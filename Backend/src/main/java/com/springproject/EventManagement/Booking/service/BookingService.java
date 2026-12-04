package com.springproject.EventManagement.Booking.service;

import com.springproject.EventManagement.Booking.dto.*;
import com.springproject.EventManagement.Booking.entity.*;
import com.springproject.EventManagement.Booking.repository.*;

import com.springproject.EventManagement.User.entity.Role;
import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.repository.UserRepository;

import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.entity.VenueSpace;
import com.springproject.EventManagement.Venue.entity.TimingPreset;
import com.springproject.EventManagement.Venue.repository.VenueRepository;
import com.springproject.EventManagement.Venue.repository.VenueSpaceRepository;
import com.springproject.EventManagement.Venue.repository.TimingPresetRepository;
import com.springproject.EventManagement.Venue.repository.OwnerVenueAccessRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.AnonymousAuthenticationToken;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;

@Service
public class BookingService {

    private static final int DEFAULT_PAGE_SIZE = 10;
    private static final int MAX_PAGE_SIZE = 50;

    private final BookingRepository bookingRepository;
    private final BookingSessionRepository bookingSessionRepository;
    private final SessionAllocationRepository sessionAllocationRepository;
    private final CustomerRepository customerRepository;
    private final VenueRepository venueRepository;
    private final VenueSpaceRepository venueSpaceRepository;
    private final TimingPresetRepository timingPresetRepository;
    private final UserRepository userRepository;
    private final OwnerVenueAccessRepository ownerVenueAccessRepository;

    public BookingService(
            BookingRepository bookingRepository,
            BookingSessionRepository bookingSessionRepository,
            SessionAllocationRepository sessionAllocationRepository,
            CustomerRepository customerRepository,
            VenueRepository venueRepository,
            VenueSpaceRepository venueSpaceRepository,
            TimingPresetRepository timingPresetRepository,
            UserRepository userRepository,
            OwnerVenueAccessRepository ownerVenueAccessRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.bookingSessionRepository = bookingSessionRepository;
        this.sessionAllocationRepository = sessionAllocationRepository;
        this.customerRepository = customerRepository;
        this.venueRepository = venueRepository;
        this.venueSpaceRepository = venueSpaceRepository;
        this.timingPresetRepository = timingPresetRepository;
        this.userRepository = userRepository;
        this.ownerVenueAccessRepository = ownerVenueAccessRepository;
    }

    // READ_COMMITTED ensures each conflict query sees the latest committed data.
    // Space locks remain held until this transaction commits or rolls back.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponse createBooking(BookingRequest request) {

        // 1. Validate the incoming request.
        if (request == null) {
            throw new IllegalArgumentException("Booking details are required.");
        }

        // A booking must reference either an existing customer
        // or contain details for a new customer, but never both.
        boolean hasExistingCustomer = request.getCustomerId() != null;
        boolean hasNewCustomer = request.getNewCustomer() != null;

        if (hasExistingCustomer == hasNewCustomer) {
            throw new IllegalArgumentException(
                    "Select an existing customer or provide new customer details."
            );
        }

        if (hasExistingCustomer && request.getCustomerId() <= 0) {
            throw new IllegalArgumentException("Invalid customer ID.");
        }

        if (request.getVenueId() == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        if (request.getEventType() == null ||
                request.getEventType().isBlank()) {
            throw new IllegalArgumentException("Event type is required.");
        }

        if (request.getExpectedGuestCount() == null ||
                request.getExpectedGuestCount() <= 0) {
            throw new IllegalArgumentException(
                    "Expected guest count must be greater than zero."
            );
        }

        // 2. Retrieve the authenticated database user.
        User createdBy = getAuthenticatedUser();

        Role role = createdBy.getRole();

        if (role != Role.OWNER && role != Role.MANAGER) {
            throw new IllegalArgumentException(
                    "Only owners and managers can create bookings."
            );
        }

        // 3. Determine the requested booking status.
        BookingStatus status = request.getStatus() == null
                ? BookingStatus.CONFIRMED
                : request.getStatus();

        if (status != BookingStatus.CONFIRMED &&
                status != BookingStatus.ON_HOLD) {
            throw new IllegalArgumentException(
                    "New bookings must be CONFIRMED or ON_HOLD."
            );
        }

        // Only owners can create ON_HOLD bookings.
        if (status == BookingStatus.ON_HOLD && role != Role.OWNER) {
            throw new IllegalArgumentException(
                    "Only owners can create bookings on hold."
            );
        }

        // Validate hold expiry.
        if (status == BookingStatus.ON_HOLD) {

            if (request.getHoldExpiresAt() == null ||
                    !request.getHoldExpiresAt().isAfter(LocalDateTime.now())) {

                throw new IllegalArgumentException(
                        "A future hold expiry time is required."
                );
            }

        } else if (request.getHoldExpiresAt() != null) {

            throw new IllegalArgumentException(
                    "Hold expiry is only applicable to ON_HOLD bookings."
            );
        }

        // 4. Retrieve the existing customer if the owner selected one.
        // New customers will be created only after booking validations succeed.
        Customer customer = null;
        if (hasExistingCustomer) {
            customer = customerRepository.findById(request.getCustomerId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Customer not found.")
                    );
        }

        // 5. Retrieve and validate the venue.
        Venue venue = venueRepository.findById(request.getVenueId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Venue not found.")
                );

        if (!venue.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot create bookings for an inactive venue."
            );
        }

        // 6. Validate the session list.
        List<BookingSessionRequest> sessionRequests = request.getSessions();

        if (sessionRequests == null || sessionRequests.isEmpty()) {
            throw new IllegalArgumentException(
                    "A booking must contain at least one session."
            );
        }

        LocalDateTime now = LocalDateTime.now();

        // TreeSet removes duplicate IDs and keeps them sorted.
        // Consistent lock ordering helps reduce deadlock risk.
        Set<Long> requestedSpaceIds = new TreeSet<>();
        List<SessionDetails> sessionDetailsList = new ArrayList<>();

        for (BookingSessionRequest sessionRequest : sessionRequests) {

            if (sessionRequest == null) {
                throw new IllegalArgumentException(
                        "Session details cannot be null."
                );
            }

            if (sessionRequest.getTimingPresetId() == null) {
                throw new IllegalArgumentException(
                        "Timing preset is required."
                );
            }

            if (sessionRequest.getSessionDate() == null) {
                throw new IllegalArgumentException(
                        "Session date is required."
                );
            }

            TimingPreset timingPreset = timingPresetRepository
                    .findById(sessionRequest.getTimingPresetId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Timing preset not found.")
                    );

            if (!timingPreset.isActive()) {
                throw new IllegalArgumentException(
                        "The selected timing preset is inactive."
                );
            }

            if (!timingPreset.getVenue().getId().equals(venue.getId())) {
                throw new IllegalArgumentException(
                        "The selected timing preset does not belong to the selected venue."
                );
            }

            // Presets must start and end on the same calendar day.
            if (timingPreset.getStartTime() == null ||
                    timingPreset.getEndTime() == null ||
                    !timingPreset.getEndTime().isAfter(timingPreset.getStartTime())) {
                throw new IllegalArgumentException(
                        "The selected timing preset must end after it starts and cannot extend past midnight."
                );
            }

            LocalDateTime startAt =
                    sessionRequest.getSessionDate().atTime(timingPreset.getStartTime());
            LocalDateTime endAt =
                    sessionRequest.getSessionDate().atTime(timingPreset.getEndTime());

            if (!startAt.isAfter(now)) {
                throw new IllegalArgumentException(
                        "Session start time must be in the future."
                );
            }

            sessionDetailsList.add(
                    new SessionDetails(sessionRequest, timingPreset, startAt, endAt)
            );

            List<Long> spaceIds = sessionRequest.getVenueSpaceIds();

            if (spaceIds == null || spaceIds.isEmpty()) {
                throw new IllegalArgumentException(
                        "Every session must have at least one allocated space."
                );
            }

            // A space cannot be repeated within the same session.
            if (new HashSet<>(spaceIds).size() != spaceIds.size()) {
                throw new IllegalArgumentException(
                        "A venue space cannot be allocated twice to the same session."
                );
            }

            for (Long spaceId : spaceIds) {

                if (spaceId == null) {
                    throw new IllegalArgumentException(
                            "Venue space ID cannot be null."
                    );
                }

                requestedSpaceIds.add(spaceId);
            }
        }

        // 7. Detect conflicts between sessions in this same request.
        validateNoInternalSessionConflicts(sessionDetailsList);

        // 8. Lock all requested venue spaces before checking database conflicts.
        List<VenueSpace> lockedSpaces =
                venueSpaceRepository.findAllByIdsForUpdate(requestedSpaceIds);

        if (lockedSpaces.size() != requestedSpaceIds.size()) {
            throw new IllegalArgumentException(
                    "One or more requested venue spaces do not exist."
            );
        }

        // Create a lookup map for the locked spaces.
        Map<Long, VenueSpace> spacesById = new HashMap<>();

        for (VenueSpace space : lockedSpaces) {

            if (!space.isActive()) {
                throw new IllegalArgumentException(
                        "One or more requested venue spaces are inactive."
                );
            }

            if (!space.getVenue().getId().equals(venue.getId())) {
                throw new IllegalArgumentException(
                        "All allocated spaces must belong to the selected venue."
                );
            }

            spacesById.put(space.getId(), space);
        }

        // 9. Check existing bookings for overlapping allocations.
        List<BookingStatus> blockingStatuses = List.of(
                BookingStatus.ON_HOLD,
                BookingStatus.CONFIRMED
        );

        for (SessionDetails sessionDetails : sessionDetailsList) {

            for (Long spaceId : sessionDetails.request().getVenueSpaceIds()) {

                long conflicts =
                        sessionAllocationRepository.countOverlappingAllocations(
                                spaceId,
                                BookingSessionStatus.ACTIVE,
                                blockingStatuses,
                                sessionDetails.startAt(),
                                sessionDetails.endAt(),
                                null
                        );

                if (conflicts > 0) {
                    throw new IllegalArgumentException(
                            "Venue space " + spaceId +
                                    " is already booked during the requested time."
                    );
                }
            }
        }

        // Create a new customer only after all booking and availability
        // validations have succeeded.
        if (hasNewCustomer) {

            CustomerRequest customerRequest = request.getNewCustomer();

            // Defensive validation in addition to the DTO's Bean Validation.
            if (customerRequest.getFullName() == null ||
                    customerRequest.getFullName().isBlank()) {
                throw new IllegalArgumentException("Customer name is required.");
            }

            if (customerRequest.getMobileNumber() == null ||
                    customerRequest.getMobileNumber().isBlank()) {
                throw new IllegalArgumentException("Customer mobile number is required.");
            }

            Customer newCustomer = new Customer();

            newCustomer.setFullName(customerRequest.getFullName().trim());
            newCustomer.setMobileNumber(customerRequest.getMobileNumber().trim());
            newCustomer.setEmail(normalizeOptionalValue(customerRequest.getEmail()));
            newCustomer.setAddress(normalizeOptionalValue(customerRequest.getAddress()));

            customer = customerRepository.save(newCustomer);
        }

        // 10. Create the main booking.
        Booking booking = new Booking();

        booking.setBookingReference(generateBookingReference());
        booking.setCustomer(customer);
        booking.setVenue(venue);
        booking.setCreatedBy(createdBy);
        booking.setEventType(request.getEventType().trim());
        booking.setEventName(normalizeOptionalValue(request.getEventName()));
        booking.setEventDetails(normalizeOptionalValue(request.getEventDetails()));
        booking.setExpectedGuestCount(request.getExpectedGuestCount());
        booking.setStatus(status);
        booking.setHoldExpiresAt(request.getHoldExpiresAt());

        Booking savedBooking = bookingRepository.save(booking);

        // 11. Create sessions and their allocations.
        List<BookingSessionResponse> sessionResponses = new ArrayList<>();

        for (SessionDetails sessionDetails : sessionDetailsList) {

            BookingSession session = new BookingSession();

            session.setBooking(savedBooking);
            session.setTimingPreset(sessionDetails.timingPreset());
            session.setStartAt(sessionDetails.startAt());
            session.setEndAt(sessionDetails.endAt());
            session.setStatus(BookingSessionStatus.ACTIVE);

            BookingSession savedSession =
                    bookingSessionRepository.save(session);

            List<SessionAllocation> allocations = new ArrayList<>();

            for (Long spaceId : sessionDetails.request().getVenueSpaceIds()) {

                SessionAllocation allocation = new SessionAllocation();

                allocation.setSession(savedSession);
                allocation.setVenueSpace(spacesById.get(spaceId));

                allocations.add(allocation);
            }

            List<SessionAllocation> savedAllocations =
                    sessionAllocationRepository.saveAll(allocations);

            // Convert allocations into response DTOs.
            List<SessionAllocationResponse> allocationResponses =
                    savedAllocations.stream()
                            .map(allocation ->
                                    new SessionAllocationResponse(
                                            allocation.getId(),
                                            allocation.getVenueSpace().getId(),
                                            allocation.getVenueSpace().getName()
                                    )
                            )
                            .toList();

            sessionResponses.add(
                    new BookingSessionResponse(
                            savedSession.getId(),
                            savedSession.getStartAt(),
                            savedSession.getEndAt(),
                            savedSession.getStatus(),
                            allocationResponses
                    )
            );
        }

        // 12. Return the complete booking response.
        return convertToResponse(savedBooking, sessionResponses);
    }

    /*
     * Retrieves all bookings belonging to a venue that the authenticated
     * owner is authorized to access.
     *
     * The repository performs filtering and pagination in the database.
     * We do not load every booking and paginate in application memory.
     */
    @Transactional(readOnly = true)
    public BookingPageResponse getAllBookings(
            Long venueId,
            BookingStatus status,
            String search,
            LocalDateTime sessionStart,
            LocalDateTime sessionEnd,
            int page,
            int size
    ) {

        // Validate the requested venue and pagination parameters.
        if (venueId == null || venueId <= 0) {
            throw new IllegalArgumentException("A valid venue ID is required.");
        }

        if (page < 0) {
            throw new IllegalArgumentException("Page number cannot be negative.");
        }

        if (size <= 0 || size > MAX_PAGE_SIZE) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and " + MAX_PAGE_SIZE + "."
            );
        }

        // A date range must contain both boundaries.
        // The upper boundary is exclusive.
        if ((sessionStart == null) != (sessionEnd == null)) {
            throw new IllegalArgumentException(
                    "Both session date range boundaries must be provided."
            );
        }

        if (sessionStart != null && !sessionStart.isBefore(sessionEnd)) {
            throw new IllegalArgumentException(
                    "Session range start must be earlier than its end."
            );
        }

        // Resolve the authenticated user from the JWT principal.
        User authenticatedUser = getAuthenticatedUser();

        // This endpoint currently uses the OWNER-to-venue assignment model.
        if (authenticatedUser.getRole() != Role.OWNER) {
            throw new IllegalArgumentException(
                    "Only owners can access the venue booking list."
            );
        }

        // Never trust the venue ID supplied by the client on its own.
        // The authenticated owner must have an explicit assignment.
        boolean hasVenueAccess =
                ownerVenueAccessRepository.existsByOwnerIdAndVenueId(
                        authenticatedUser.getId(),
                        venueId
                );

        if (!hasVenueAccess) {
            throw new IllegalArgumentException(
                    "You do not have access to this venue."
            );
        }

        // Normalize search input so blank strings do not become filters.
        String normalizedSearch =
                search == null || search.isBlank()
                        ? null
                        : search.trim();

        // PageRequest is zero-based. An unsorted Pageable is used because
        // the repository query already defines newest bookings first.
        Pageable pageable = PageRequest.of(page, size);

        // Filtering and pagination happen in the database.
        Page<Booking> bookingPage = bookingRepository.searchBookings(
                venueId,
                status,
                normalizedSearch,
                sessionStart,
                sessionEnd,
                pageable
        );

        // Convert only the current page into response DTOs.
        List<BookingResponse> bookingResponses =
                bookingPage.getContent()
                        .stream()
                        .map(this::convertBookingWithSessions)
                        .toList();

        // Return pagination metadata alongside the current page content.
        return new BookingPageResponse(
                bookingResponses,
                bookingPage.getNumber(),
                bookingPage.getSize(),
                bookingPage.getTotalElements(),
                bookingPage.getTotalPages(),
                bookingPage.isLast()
        );
    }

    /*
     * Builds the owner dashboard for one assigned venue.
     *
     * Upcoming bookings are sourced from active future sessions and then
     * deduplicated by booking ID. Since findUpcomingEvents sorts sessions
     * chronologically, the first occurrence of each booking represents its
     * earliest upcoming session and determines its dashboard position.
     *
     * On-hold bookings are ordered by creation time so the oldest request
     * receives priority. Completed bookings are counted using completedAt,
     * bounded to the current calendar month.
     */
    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(Long venueId) {

        if (venueId == null || venueId <= 0) {
            throw new IllegalArgumentException("A valid venue ID is required.");
        }

        // Resolve the owner from the authenticated JWT principal.
        User authenticatedUser = getAuthenticatedUser();

        if (authenticatedUser.getRole() != Role.OWNER) {
            throw new IllegalArgumentException(
                    "Only owners can access the venue dashboard."
            );
        }

        // The client-supplied venue ID is accepted only when this owner
        // has an explicit assignment to that venue.
        boolean hasVenueAccess =
                ownerVenueAccessRepository.existsByOwnerIdAndVenueId(
                        authenticatedUser.getId(),
                        venueId
                );

        if (!hasVenueAccess) {
            throw new IllegalArgumentException(
                    "You do not have access to this venue."
            );
        }

        LocalDateTime now = LocalDateTime.now();

        // The repository returns sessions in ascending start-time order.
        // LinkedHashMap preserves that order while ensuring each booking
        // appears only once, even when it has multiple future sessions.
        List<BookingSession> upcomingSessions =
                bookingSessionRepository.findUpcomingEvents(
                        venueId,
                        BookingSessionStatus.ACTIVE,
                        BookingStatus.CONFIRMED,
                        now
                );

        Map<Long, Booking> uniqueUpcomingBookings = new LinkedHashMap<>();

        for (BookingSession session : upcomingSessions) {
            Booking booking = session.getBooking();
            uniqueUpcomingBookings.putIfAbsent(booking.getId(), booking);
        }

        List<BookingResponse> upcomingBookingResponses =
                uniqueUpcomingBookings.values()
                        .stream()
                        .map(this::convertBookingWithSessions)
                        .toList();

        // Oldest ON_HOLD request first, preserving the agreed priority rule.
        List<Booking> onHoldBookings =
                bookingRepository.findByVenueIdAndStatusOrderByCreatedAtAsc(
                        venueId,
                        BookingStatus.ON_HOLD
                );

        List<BookingResponse> onHoldBookingResponses =
                onHoldBookings.stream()
                        .map(this::convertBookingWithSessions)
                        .toList();

        // Use one captured timestamp to derive consistent month boundaries.
        YearMonth currentMonth = YearMonth.from(now);
        LocalDateTime monthStart =
                currentMonth.atDay(1).atStartOfDay();
        LocalDateTime nextMonthStart =
                currentMonth.plusMonths(1).atDay(1).atStartOfDay();

        long completedThisMonthCount =
                bookingRepository
                        .countByVenueIdAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(
                                venueId,
                                BookingStatus.COMPLETED,
                                monthStart,
                                nextMonthStart
                        );

        return new DashboardResponse(
                upcomingBookingResponses,
                onHoldBookingResponses,
                completedThisMonthCount
        );
    }

    /*
     * Loads the sessions and allocations for one booking and converts
     * the complete entity graph into the existing response structure.
     *
     * This runs inside the read-only service transaction so lazy-loaded
     * relationships remain accessible during conversion.
     */
    private BookingResponse convertBookingWithSessions(Booking booking) {

        List<BookingSession> sessions =
                bookingSessionRepository.findByBookingId(booking.getId());

        List<BookingSessionResponse> sessionResponses =
                sessions.stream()
                        .map(this::convertSessionWithAllocations)
                        .toList();

        return convertToResponse(booking, sessionResponses);
    }

    // Convert one session and all its venue-space allocations.
    private BookingSessionResponse convertSessionWithAllocations(
            BookingSession session
    ) {

        List<SessionAllocation> allocations =
                sessionAllocationRepository.findBySessionId(session.getId());

        List<SessionAllocationResponse> allocationResponses =
                allocations.stream()
                        .map(allocation ->
                                new SessionAllocationResponse(
                                        allocation.getId(),
                                        allocation.getVenueSpace().getId(),
                                        allocation.getVenueSpace().getName()
                                )
                        )
                        .toList();

        return new BookingSessionResponse(
                session.getId(),
                session.getStartAt(),
                session.getEndAt(),
                session.getStatus(),
                allocationResponses
        );
    }

    // Prevent overlapping sessions within the same booking request
    // when they attempt to reserve the same venue space.
    private void validateNoInternalSessionConflicts(
            List<SessionDetails> sessions
    ) {

        for (int i = 0; i < sessions.size(); i++) {

            SessionDetails first = sessions.get(i);

            for (int j = i + 1; j < sessions.size(); j++) {

                SessionDetails second = sessions.get(j);

                // Check whether the two sessions share any venue space.
                Set<Long> commonSpaceIds =
                        new HashSet<>(first.request().getVenueSpaceIds());

                commonSpaceIds.retainAll(second.request().getVenueSpaceIds());

                if (commonSpaceIds.isEmpty()) {
                    continue;
                }

                // Half-open interval overlap:
                // first.start < second.end AND first.end > second.start.
                boolean overlaps =
                        first.startAt().isBefore(second.endAt()) &&
                                first.endAt().isAfter(second.startAt());

                if (overlaps) {
                    throw new IllegalArgumentException(
                            "Two sessions in the same booking overlap for venue space(s): "
                                    + commonSpaceIds
                    );
                }
            }
        }
    }

    // Holds the validated preset and its date-specific session boundaries.
    private record SessionDetails(
            BookingSessionRequest request,
            TimingPreset timingPreset,
            LocalDateTime startAt,
            LocalDateTime endAt
    ) {
    }

    // Retrieve the authenticated application user.
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication instanceof AnonymousAuthenticationToken) {

            throw new IllegalArgumentException(
                    "Authentication is required."
            );
        }

        String mobileNumber = authentication.getName();

        return userRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Authenticated user not found."
                        )
                );
    }

    // Generate a unique human-readable booking reference.
    private String generateBookingReference() {

        String reference;

        do {
            String randomPart = UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 12)
                    .toUpperCase();

            reference = "BK-" + randomPart;

        } while (bookingRepository.existsByBookingReference(reference));

        return reference;
    }

    // Convert blank optional values into null.
    private String normalizeOptionalValue(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    // Convert the saved booking and its sessions into the API response.
    private BookingResponse convertToResponse(
            Booking booking,
            List<BookingSessionResponse> sessions
    ) {

        return new BookingResponse(
                booking.getId(),
                booking.getBookingReference(),
                booking.getCustomer().getId(),
                booking.getCustomer().getFullName(),
                booking.getCustomer().getMobileNumber(),
                booking.getVenue().getId(),
                booking.getVenue().getName(),
                booking.getCreatedBy().getFullName(),
                booking.getEventType(),
                booking.getEventName(),
                booking.getEventDetails(),
                booking.getExpectedGuestCount(),
                booking.getStatus(),
                booking.getHoldExpiresAt(),
                booking.getCreatedAt(),
                booking.getUpdatedAt(),
                sessions
        );
    }
}

/*
 * Concurrency reminder:
 *
 * 1. Manager A locks the requested space.
 * 2. Manager B waits for the same space lock.
 * 3. Manager A checks availability, saves, and commits.
 * 4. Manager B acquires the lock.
 * 5. Manager B's READ_COMMITTED conflict query sees A's committed booking
 *    and rejects the overlapping request.
 *
 * Every operation that changes allocations must follow the same
 * locking protocol. Do not bypass it during edits or rescheduling.
 */
