
package com.springproject.EventManagement.Booking.controller;

import com.springproject.EventManagement.Booking.dto.BookingRequest;
import com.springproject.EventManagement.Booking.dto.BookingResponse;
import com.springproject.EventManagement.Booking.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/*
 * REST Controller for booking-related HTTP requests.
 *
 * The controller acts as the entry point between the frontend
 * and the BookingService.
 *
 * It handles:
 * 1. Receiving HTTP requests.
 * 2. Validating incoming request data.
 * 3. Calling the appropriate service method.
 * 4. Returning HTTP responses.
 *
 * Business logic belongs in BookingService, not here.
 */
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    // Constructor injection ensures BookingService is provided by Spring.
    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    /*
     * Create a new booking.
     *
     * HTTP Method: POST
     * Endpoint: /api/bookings
     *
     * @Valid triggers Bean Validation on BookingRequest.
     * It also validates nested session objects because BookingRequest
     * uses @Valid on its sessions field.
     *
     * The authenticated user is obtained inside BookingService
     * from Spring Security. The frontend must never supply createdBy.
     *
     * HTTP 201 CREATED indicates that the booking was successfully created.
     */
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request
    ) {

        BookingResponse response = bookingService.createBooking(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
