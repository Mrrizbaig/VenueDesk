
package com.springproject.EventManagement.Booking.repository;

import com.springproject.EventManagement.Booking.entity.Booking;
import com.springproject.EventManagement.Booking.entity.BookingStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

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

    // Retrieve bookings for a venue filtered by their lifecycle status.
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
}
