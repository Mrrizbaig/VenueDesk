
package com.springproject.EventManagement.Calendar.service;

import com.springproject.EventManagement.Booking.dto.SessionAllocationResponse;
import com.springproject.EventManagement.Booking.entity.Booking;
import com.springproject.EventManagement.Booking.entity.BookingSession;
import com.springproject.EventManagement.Booking.entity.BookingSessionStatus;
import com.springproject.EventManagement.Booking.entity.BookingStatus;
import com.springproject.EventManagement.Booking.entity.SessionAllocation;
import com.springproject.EventManagement.Booking.repository.BookingSessionRepository;
import com.springproject.EventManagement.Booking.repository.SessionAllocationRepository;

import com.springproject.EventManagement.Calendar.dto.CalendarMonthResponse;
import com.springproject.EventManagement.Calendar.dto.CalendarSessionResponse;

import com.springproject.EventManagement.User.entity.Role;
import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.repository.UserRepository;

import com.springproject.EventManagement.Venue.dto.TimingPresetResponse;
import com.springproject.EventManagement.Venue.dto.VenueSpaceResponse;
import com.springproject.EventManagement.Venue.entity.TimingPreset;
import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.entity.VenueSpace;
import com.springproject.EventManagement.Venue.repository.OwnerVenueAccessRepository;
import com.springproject.EventManagement.Venue.repository.TimingPresetRepository;
import com.springproject.EventManagement.Venue.repository.VenueRepository;
import com.springproject.EventManagement.Venue.repository.VenueSpaceRepository;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CalendarService {

    private final VenueRepository venueRepository;
    private final VenueSpaceRepository venueSpaceRepository;
    private final TimingPresetRepository timingPresetRepository;
    private final BookingSessionRepository bookingSessionRepository;
    private final SessionAllocationRepository sessionAllocationRepository;
    private final OwnerVenueAccessRepository ownerVenueAccessRepository;
    private final UserRepository userRepository;

    public CalendarService(
            VenueRepository venueRepository,
            VenueSpaceRepository venueSpaceRepository,
            TimingPresetRepository timingPresetRepository,
            BookingSessionRepository bookingSessionRepository,
            SessionAllocationRepository sessionAllocationRepository,
            OwnerVenueAccessRepository ownerVenueAccessRepository,
            UserRepository userRepository
    ) {
        this.venueRepository = venueRepository;
        this.venueSpaceRepository = venueSpaceRepository;
        this.timingPresetRepository = timingPresetRepository;
        this.bookingSessionRepository = bookingSessionRepository;
        this.sessionAllocationRepository = sessionAllocationRepository;
        this.ownerVenueAccessRepository = ownerVenueAccessRepository;
        this.userRepository = userRepository;
    }

    /**
     * Retrieves all data required to display one venue's monthly calendar.
     *
     * CalendarController calls this method with the venue ID, year and month.
     * The method validates access, loads the venue's active booking options,
     * retrieves relevant sessions and combines their allocations.
     */
    @Transactional(readOnly = true)
    public CalendarMonthResponse getMonthlyCalendar(
            Long venueId,
            int year,
            int month
    ) {

        // Validate the venue ID before using it in repository queries.
        if (venueId == null || venueId <= 0) {
            throw new IllegalArgumentException("A valid venue ID is required.");
        }

        // YearMonth validates the supplied year and month.
        YearMonth requestedMonth;

        try {
            requestedMonth = YearMonth.of(year, month);
        } catch (java.time.DateTimeException exception) {
            throw new IllegalArgumentException(
                    "A valid year and month are required."
            );
        }

        // Follow the same authentication pattern used by BookingService.
        User authenticatedUser = getAuthenticatedUser();

        // The existing calendar access model is restricted to owners.
        if (authenticatedUser.getRole() != Role.OWNER) {
            throw new IllegalArgumentException(
                    "Only owners can access the venue calendar."
            );
        }

        // Never trust a venue ID supplied by the frontend without checking
        // that the authenticated owner has an explicit access assignment.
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

        // Retrieve the venue and ensure it is active.
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Venue not found.")
                );

        if (!venue.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot access the calendar of an inactive venue."
            );
        }

        // Load active spaces in their configured display order.
        // These are the spaces the owner can allocate to new bookings.
        List<VenueSpaceResponse> spaces =
                venueSpaceRepository
                        .findByVenueIdAndActiveTrueOrderByDisplayOrderAsc(venueId)
                        .stream()
                        .map(space -> new VenueSpaceResponse(
                                space.getId(),
                                space.getVenue().getId(),
                                space.getName(),
                                space.getDescription(),
                                space.isActive(),
                                space.getDisplayOrder()
                        ))
                        .toList();

        // Load the venue's active timing presets.
        // The calendar uses preset IDs and names as booking units.
        List<TimingPresetResponse> timingPresets =
                timingPresetRepository
                        .findByVenueIdAndActiveTrueOrderByStartTimeAsc(venueId)
                        .stream()
                        .map(preset -> new TimingPresetResponse(
                                preset.getId(),
                                preset.getVenue().getId(),
                                preset.getName(),
                                preset.getStartTime(),
                                preset.getEndTime(),
                                preset.isActive()
                        ))
                        .toList();

        // Define the requested month as [monthStart, monthEnd).
        // This allows the query to include sessions overlapping either
        // boundary without including sessions starting exactly at monthEnd.
        LocalDateTime monthStart =
                requestedMonth.atDay(1).atStartOfDay();

        LocalDateTime monthEnd =
                requestedMonth.plusMonths(1).atDay(1).atStartOfDay();

        // Only active sessions from confirmed or on-hold bookings occupy
        // calendar availability. Cancelled, expired and completed bookings
        // are excluded.
        List<BookingSession> sessions =
                bookingSessionRepository.findCalendarSessions(
                        venueId,
                        BookingSessionStatus.ACTIVE,
                        List.of(
                                BookingStatus.CONFIRMED,
                                BookingStatus.ON_HOLD
                        ),
                        monthStart,
                        monthEnd
                );

        // Collect session IDs so allocations can be fetched in one query.
        // This avoids executing a separate allocation query for every session.
        List<Long> sessionIds = sessions.stream()
                .map(BookingSession::getId)
                .toList();

        List<SessionAllocation> allocations = sessionIds.isEmpty()
                ? List.of()
                : sessionAllocationRepository.findCalendarAllocations(sessionIds);

        // Group allocation responses by their booking session ID.
        // This makes it straightforward to attach the correct spaces
        // to each CalendarSessionResponse.
        Map<Long, List<SessionAllocationResponse>> allocationsBySession =
                new HashMap<>();

        for (SessionAllocation allocation : allocations) {

            Long sessionId = allocation.getSession().getId();
            VenueSpace space = allocation.getVenueSpace();

            allocationsBySession
                    .computeIfAbsent(sessionId, key -> new ArrayList<>())
                    .add(new SessionAllocationResponse(
                            allocation.getId(),
                            space.getId(),
                            space.getName()
                    ));
        }

        // Convert each session entity into the API response.
        // The session's timing preset is returned by ID and name;
        // raw start and end times are not included in the calendar session DTO.
        List<CalendarSessionResponse> calendarSessions =
                sessions.stream()
                        .map(session -> {

                            Booking booking = session.getBooking();
                            TimingPreset preset = session.getTimingPreset();

                            return new CalendarSessionResponse(
                                    session.getId(),
                                    booking.getBookingReference(),
                                    booking.getCustomer().getFullName(),
                                    booking.getEventType(),
                                    booking.getEventName(),
                                    session.getStartAt().toLocalDate(),
                                    preset != null ? preset.getId() : null,
                                    preset != null ? preset.getName() : null,
                                    booking.getStatus(),
                                    session.getStatus(),
                                    allocationsBySession.getOrDefault(
                                            session.getId(),
                                            List.of()
                                    )
                            );
                        })
                        .toList();

        // Combine the venue's booking options and existing sessions
        // into the single response consumed by the calendar frontend.
        return new CalendarMonthResponse(
                venueId,
                year,
                month,
                spaces,
                timingPresets,
                calendarSessions
        );
    }

    /**
     * Resolves the currently authenticated user from the JWT principal.
     *
     * JwtService stores the mobile number as the JWT subject.
     * Spring Security exposes that subject through authentication.getName().
     */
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
}
