
package com.springproject.EventManagement.Booking.repository;

import com.springproject.EventManagement.Booking.entity.BookingSession;
import com.springproject.EventManagement.Booking.entity.BookingSessionStatus;
import com.springproject.EventManagement.Booking.entity.BookingStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingSessionRepository
        extends JpaRepository<BookingSession, Long> {

    // Retrieve all sessions belonging to a particular booking.
    List<BookingSession> findByBookingId(Long bookingId);

    // Retrieve sessions with a specific status belonging to a booking.
    List<BookingSession> findByBookingIdAndStatus(
            Long bookingId,
            BookingSessionStatus status
    );

    // Retrieve active sessions overlapping today's date for a venue.
    // The interval conditions also handle events that cross midnight.
    @Query("""
            SELECT bs
            FROM BookingSession bs
            JOIN FETCH bs.booking b
            WHERE b.venue.id = :venueId
            AND bs.status = :sessionStatus
            AND b.status NOT IN :excludedBookingStatuses
            AND bs.startAt < :dayEnd
            AND bs.endAt > :dayStart
            ORDER BY bs.startAt ASC
            """)
    List<BookingSession> findTodaysSchedule(
            @Param("venueId") Long venueId,
            @Param("sessionStatus") BookingSessionStatus sessionStatus,
            @Param("excludedBookingStatuses") List<BookingStatus> excludedBookingStatuses,
            @Param("dayStart") LocalDateTime dayStart,
            @Param("dayEnd") LocalDateTime dayEnd
    );

    // Retrieve future active sessions belonging to confirmed bookings.
    @Query("""
            SELECT bs
            FROM BookingSession bs
            JOIN FETCH bs.booking b
            WHERE b.venue.id = :venueId
            AND bs.status = :sessionStatus
            AND b.status = :bookingStatus
            AND bs.startAt >= :currentDateTime
            ORDER BY bs.startAt ASC
            """)
    List<BookingSession> findUpcomingEvents(
            @Param("venueId") Long venueId,
            @Param("sessionStatus") BookingSessionStatus sessionStatus,
            @Param("bookingStatus") BookingStatus bookingStatus,
            @Param("currentDateTime") LocalDateTime currentDateTime
    );

    // Retrieve every active booking session overlapping a calendar month.
    // Fetching the booking here avoids an additional query per session.
    @Query("""
            SELECT bs
            FROM BookingSession bs
            JOIN FETCH bs.booking b
            WHERE b.venue.id = :venueId
            AND bs.status = :sessionStatus
            AND b.status IN :bookingStatuses
            AND bs.startAt < :monthEnd
            AND bs.endAt > :monthStart
            ORDER BY bs.startAt ASC
            """)
    List<BookingSession> findCalendarSessions(
            @Param("venueId") Long venueId,
            @Param("sessionStatus") BookingSessionStatus sessionStatus,
            @Param("bookingStatuses") List<BookingStatus> bookingStatuses,
            @Param("monthStart") LocalDateTime monthStart,
            @Param("monthEnd") LocalDateTime monthEnd
    );
}
