
package com.springproject.EventManagement.Booking.repository;

import com.springproject.EventManagement.Booking.entity.BookingStatus;
import com.springproject.EventManagement.Booking.entity.BookingSessionStatus;
import com.springproject.EventManagement.Booking.entity.SessionAllocation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;


// This repository is particularly important because this supports booking conflict detection.
// This query detects conflicts, but it does not prevent two simultaneous transactions from both passing the check.
@Repository
public interface SessionAllocationRepository
        extends JpaRepository<SessionAllocation, Long> {

    // Retrieve all space allocations belonging to a session.
    List<SessionAllocation> findBySessionId(Long sessionId);

    // Check whether a space is already allocated to the same session.
    boolean existsBySessionIdAndVenueSpaceId(
            Long sessionId,
            Long venueSpaceId
    );

    // Count allocations that conflict with a proposed time interval.
    @Query("""
            SELECT COUNT(sa)
            FROM SessionAllocation sa
            JOIN sa.session s
            JOIN s.booking b
            WHERE sa.venueSpace.id = :venueSpaceId
              AND s.status = :sessionStatus
              AND b.status IN :blockingStatuses
              AND s.startAt < :requestedEnd
              AND s.endAt > :requestedStart
              AND (:excludedBookingId IS NULL OR b.id <> :excludedBookingId)
            """)
    long countOverlappingAllocations(
            @Param("venueSpaceId") Long venueSpaceId,
            @Param("sessionStatus") BookingSessionStatus sessionStatus,
            @Param("blockingStatuses") List<BookingStatus> blockingStatuses,
            @Param("requestedStart") LocalDateTime requestedStart,
            @Param("requestedEnd") LocalDateTime requestedEnd,
            @Param("excludedBookingId") Long excludedBookingId
    );

    // Retrieve allocations for multiple calendar sessions in one query.
    // Fetching VenueSpace avoids additional queries when building calendar responses.
    @Query("""
            SELECT sa
            FROM SessionAllocation sa
            JOIN FETCH sa.venueSpace vs
            WHERE sa.session.id IN :sessionIds
            ORDER BY sa.session.id ASC, vs.displayOrder ASC
            """)
    List<SessionAllocation> findCalendarAllocations(
            @Param("sessionIds") Collection<Long> sessionIds
    );
}
