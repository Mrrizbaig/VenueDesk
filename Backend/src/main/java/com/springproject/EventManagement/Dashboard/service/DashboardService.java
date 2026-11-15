
package com.springproject.EventManagement.Dashboard.service;

import com.springproject.EventManagement.Booking.entity.*;
import com.springproject.EventManagement.Booking.repository.BookingRepository;
import com.springproject.EventManagement.Booking.repository.BookingSessionRepository;

import com.springproject.EventManagement.Dashboard.dto.DashboardResponse;
import com.springproject.EventManagement.Dashboard.dto.DashboardActivityResponse;
import com.springproject.EventManagement.Dashboard.dto.ScheduleItemResponse;

import com.springproject.EventManagement.User.entity.Role;
import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.repository.UserRepository;

import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.repository.VenueRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.AnonymousAuthenticationToken;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DashboardService {

    private final BookingRepository bookingRepository;
    private final BookingSessionRepository bookingSessionRepository;
    private final VenueRepository venueRepository;
    private final UserRepository userRepository;

    public DashboardService(
            BookingRepository bookingRepository,
            BookingSessionRepository bookingSessionRepository,
            VenueRepository venueRepository,
            UserRepository userRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.bookingSessionRepository = bookingSessionRepository;
        this.venueRepository = venueRepository;
        this.userRepository = userRepository;
    }

    // Retrieve all dashboard information for the selected venue.
    @Transactional(readOnly = true)
    public DashboardResponse getDashboardOverview(Long venueId) {

        // 1. Retrieve the authenticated database user.
        User authenticatedUser = getAuthenticatedUser();

        // 2. Validate the user's role.
        Role role = authenticatedUser.getRole();

        if (role != Role.OWNER && role != Role.MANAGER) {
            throw new IllegalArgumentException(
                    "Only owners and managers can access the dashboard."
            );
        }

        // 3. Retrieve the selected venue.
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Venue not found.")
                );

        // 4. Verify venue ownership.
        // The current V1 ownership model supports primary owners.
        if (role == Role.OWNER &&
                !venue.getOwner().getId().equals(authenticatedUser.getId())) {

            throw new IllegalArgumentException(
                    "You do not have access to this venue."
            );
        }

        // Manager venue assignments are not implemented yet.
        if (role == Role.MANAGER) {
            throw new IllegalArgumentException(
                    "Manager venue access has not been configured."
            );
        }

        // 5. Retrieve summary metrics.
        long totalBookings =
                bookingRepository.countByVenueId(venueId);

        long confirmedBookings =
                bookingRepository.countByVenueIdAndStatus(
                        venueId,
                        BookingStatus.CONFIRMED
                );

        long onHoldBookings =
                bookingRepository.countByVenueIdAndStatus(
                        venueId,
                        BookingStatus.ON_HOLD
                );

        // 6. Define today's time boundaries.
        LocalDate today = LocalDate.now();

        LocalDateTime dayStart = today.atStartOfDay();
        LocalDateTime dayEnd = today.plusDays(1).atStartOfDay();

        LocalDateTime now = LocalDateTime.now();

        // 7. Retrieve today's active schedule.
        List<ScheduleItemResponse> todaysSchedule =
                bookingSessionRepository.findTodaysSchedule(
                                venueId,
                                BookingSessionStatus.ACTIVE,
                                List.of(
                                        BookingStatus.CANCELLED,
                                        BookingStatus.EXPIRED
                                ),
                                dayStart,
                                dayEnd
                        )
                        .stream()
                        .map(session -> {

                            Booking booking = session.getBooking();

                            return new ScheduleItemResponse(
                                    booking.getId(),
                                    booking.getBookingReference(),
                                    booking.getCustomer().getFullName(),
                                    booking.getCustomer().getMobileNumber(),
                                    booking.getEventType(),
                                    session.getStartAt(),
                                    session.getEndAt(),
                                    booking.getStatus()
                            );
                        })
                        .toList();

        // 8. Retrieve upcoming confirmed sessions.
        List<BookingSession> upcomingSessions =
                bookingSessionRepository.findUpcomingEvents(
                        venueId,
                        BookingSessionStatus.ACTIVE,
                        BookingStatus.CONFIRMED,
                        now
                );

        // Count distinct bookings, not individual sessions.
        long upcomingEvents = upcomingSessions.stream()
                .map(session -> session.getBooking().getId())
                .distinct()
                .count();

        // 9. Retrieve the five most recently created bookings.
        List<DashboardActivityResponse> recentActivities =
                bookingRepository
                        .findTop5ByVenueIdOrderByCreatedAtDesc(venueId)
                        .stream()
                        .map(booking -> new DashboardActivityResponse(
                                booking.getId(),
                                booking.getBookingReference(),
                                booking.getCustomer().getFullName(),
                                booking.getCustomer().getMobileNumber(),
                                booking.getEventType(),
                                booking.getStatus(),
                                booking.getCreatedAt()
                        ))
                        .toList();

        // 10. Assemble the complete dashboard response.
        return new DashboardResponse(
                totalBookings,
                confirmedBookings,
                onHoldBookings,
                upcomingEvents,
                todaysSchedule,
                recentActivities
        );
    }

    // Retrieve the authenticated application user.
    // Follows the same approach used in BookingService.
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication instanceof AnonymousAuthenticationToken) {

            throw new IllegalArgumentException(
                    "Authentication is required to access the dashboard."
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
