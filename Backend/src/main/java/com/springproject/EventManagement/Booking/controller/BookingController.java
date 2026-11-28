
package com.springproject.EventManagement.Booking.controller;

import com.springproject.EventManagement.Booking.dto.BookingPageResponse;
import com.springproject.EventManagement.Booking.dto.BookingRequest;
import com.springproject.EventManagement.Booking.dto.BookingResponse;
import com.springproject.EventManagement.Booking.dto.DashboardResponse;
import com.springproject.EventManagement.Booking.entity.BookingStatus;
import com.springproject.EventManagement.Booking.service.BookingService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Create a new booking.
    // The existing POST endpoint and its response behavior are preserved.
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @RequestBody BookingRequest request
    ) {

        BookingResponse response = bookingService.createBooking(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    /*
     * Retrieve all bookings for an authorized venue.
     *
     * Optional filters:
     * - status
     * - search
     * - sessionStart and sessionEnd
     *
     * Pagination is performed by the service and repository.
     */
    @GetMapping
    public ResponseEntity<BookingPageResponse> getAllBookings(

            // Required because an owner may have access to multiple venues.
            @RequestParam Long venueId,

            // Spring converts values such as CONFIRMED into BookingStatus.
            @RequestParam(required = false) BookingStatus status,

            // Searches booking reference, customer name and mobile number.
            @RequestParam(required = false) String search,

            // ISO date-time format, for example 2026-12-01T00:00:00.
            // The start boundary is inclusive.
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime sessionStart,

            // The end boundary is exclusive.
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime sessionEnd,

            // Pagination uses zero-based page numbering.
            @RequestParam(defaultValue = "0") int page,

            // The service validates the maximum permitted page size.
            @RequestParam(defaultValue = "10") int size
    ) {

        BookingPageResponse response = bookingService.getAllBookings(
                venueId,
                status,
                search,
                sessionStart,
                sessionEnd,
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    /*
     * Retrieve the aggregated dashboard data for an authorized venue.
     *
     * The service handles:
     * - Owner authentication and venue-access validation.
     * - Upcoming confirmed bookings.
     * - On-hold bookings.
     * - Completed bookings this month.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard(
            @RequestParam Long venueId
    ) {

        DashboardResponse response = bookingService.getDashboard(venueId);

        return ResponseEntity.ok(response);
    }
}
