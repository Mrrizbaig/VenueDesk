
package com.springproject.EventManagement.Booking.repository;

import com.springproject.EventManagement.Booking.entity.Booking;
import com.springproject.EventManagement.Booking.entity.BookingStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Retrieve a booking using its human-readable reference.
    Optional<Booking> findByBookingReference(String bookingReference);

    // Check whether a generated booking reference already exists.
    boolean existsByBookingReference(String bookingReference);

    // Retrieve bookings belonging to a particular customer.
    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    // Retrieve bookings for a venue filtered by lifecycle status.
    List<Booking> findByVenueIdAndStatusOrderByCreatedAtDesc(
            Long venueId,
            BookingStatus status
    );

    // Retrieve all bookings for a venue, newest first.
    List<Booking> findByVenueIdOrderByCreatedAtDesc(Long venueId);

    // Count all bookings belonging to the selected venue.
    long countByVenueId(Long venueId);

    // Count bookings for a venue with a particular status.
    long countByVenueIdAndStatus(Long venueId, BookingStatus status);

    // Retrieve the five most recently created bookings for dashboard activity.
    List<Booking> findTop5ByVenueIdOrderByCreatedAtDesc(Long venueId);


    /*
     * Dashboard query: retrieve on-hold bookings in request-priority order.
     *
     * The oldest booking is returned first, allowing the owner to review
     * earlier requests before later requests.
     */
    List<Booking> findByVenueIdAndStatusOrderByCreatedAtAsc(
            Long venueId,
            BookingStatus status
    );


    /*
     * Dashboard metric: count bookings completed during a date-time range.
     *
     * The service should pass:
     * - monthStart: first day of the month at 00:00
     * - nextMonthStart: first day of the following month at 00:00
     *
     * The upper boundary is exclusive, preventing overlap between months.
     * completedAt is used because updatedAt may change for unrelated edits.
     */
    long countByVenueIdAndStatusAndCompletedAtGreaterThanEqualAndCompletedAtLessThan(
            Long venueId,
            BookingStatus status,
            LocalDateTime monthStart,
            LocalDateTime nextMonthStart
    );


    /*
     * Paginated booking search for the owner-facing All Bookings page.
     *
     * Supported filters:
     * 1. Venue ID
     * 2. Booking status (optional)
     * 3. Booking reference, customer name or mobile number (optional)
     * 4. Session date range (optional)
     *
     * Date filtering uses session overlap:
     * - A session must end after the requested range starts.
     * - A session must start before the requested range ends.
     *
     * This correctly handles sessions that cross midnight.
     *
     * EXISTS prevents duplicate bookings when multiple sessions match.
     */
    @Query(
            value = """
                    SELECT b
                    FROM Booking b
                    JOIN b.customer c
                    WHERE b.venue.id = :venueId

                    AND (
                        :status IS NULL
                        OR b.status = :status
                    )

                    AND (
                        :search IS NULL
                        OR LOWER(b.bookingReference)
                            LIKE LOWER(CONCAT('%', :search, '%'))
                        OR LOWER(c.fullName)
                            LIKE LOWER(CONCAT('%', :search, '%'))
                        OR c.mobileNumber
                            LIKE CONCAT('%', :search, '%')
                    )

                    AND (
                        (
                            :sessionStart IS NULL
                            AND :sessionEnd IS NULL
                        )
                        OR EXISTS (
                            SELECT bs.id
                            FROM BookingSession bs
                            WHERE bs.booking = b

                            AND (
                                :sessionStart IS NULL
                                OR bs.endAt > :sessionStart
                            )

                            AND (
                                :sessionEnd IS NULL
                                OR bs.startAt < :sessionEnd
                            )
                        )
                    )

                    ORDER BY b.createdAt DESC
                    """,

            countQuery = """
                    SELECT COUNT(b.id)
                    FROM Booking b
                    JOIN b.customer c
                    WHERE b.venue.id = :venueId

                    AND (
                        :status IS NULL
                        OR b.status = :status
                    )

                    AND (
                        :search IS NULL
                        OR LOWER(b.bookingReference)
                            LIKE LOWER(CONCAT('%', :search, '%'))
                        OR LOWER(c.fullName)
                            LIKE LOWER(CONCAT('%', :search, '%'))
                        OR c.mobileNumber
                            LIKE CONCAT('%', :search, '%')
                    )

                    AND (
                        (
                            :sessionStart IS NULL
                            AND :sessionEnd IS NULL
                        )
                        OR EXISTS (
                            SELECT bs.id
                            FROM BookingSession bs
                            WHERE bs.booking = b

                            AND (
                                :sessionStart IS NULL
                                OR bs.endAt > :sessionStart
                            )

                            AND (
                                :sessionEnd IS NULL
                                OR bs.startAt < :sessionEnd
                            )
                        )
                    )
                    """
    )
    Page<Booking> searchBookings(
            @Param("venueId") Long venueId,
            @Param("status") BookingStatus status,
            @Param("search") String search,
            @Param("sessionStart") LocalDateTime sessionStart,
            @Param("sessionEnd") LocalDateTime sessionEnd,
            Pageable pageable
    );
}
