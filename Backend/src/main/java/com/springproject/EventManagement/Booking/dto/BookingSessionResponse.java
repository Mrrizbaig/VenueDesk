
package com.springproject.EventManagement.Booking.dto;

import com.springproject.EventManagement.Booking.entity.BookingSessionStatus;

import java.time.LocalDateTime;
import java.util.List;

// A booking session contains multiple allocations.
public class BookingSessionResponse {
    private Long id;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private BookingSessionStatus status;
    private List<SessionAllocationResponse> allocations;
   // Returning a list of SessionAllocationResponse objects lets the frontend display all reserved spaces
    // without exposing JPA relationships.

    public BookingSessionResponse(
            Long id,
            LocalDateTime startAt,
            LocalDateTime endAt,
            BookingSessionStatus status,
            List<SessionAllocationResponse> allocations
    ) {
        this.id = id;
        this.startAt = startAt;
        this.endAt = endAt;
        this.status = status;
        this.allocations = allocations;
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getStartAt() {
        return startAt;
    }

    public LocalDateTime getEndAt() {
        return endAt;
    }

    public BookingSessionStatus getStatus() {
        return status;
    }

    public List<SessionAllocationResponse> getAllocations() {
        return allocations;
    }
}
