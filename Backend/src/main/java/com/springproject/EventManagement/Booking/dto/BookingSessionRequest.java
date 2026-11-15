
package com.springproject.EventManagement.Booking.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Future;

import java.time.LocalDateTime;
import java.util.List;


// The service must verify that every supplied space exists, is active, and belongs to the booking's venue.
public class BookingSessionRequest {

    @NotNull(message = "Session start time is required.")
    @Future(message = "Session start time must be in the future.")
    private LocalDateTime startAt;

    @NotNull(message = "Session end time is required.")
    private LocalDateTime endAt;

    @NotEmpty(message = "At least one venue space must be allocated.")
    private List<@NotNull(message = "Venue space ID cannot be null.") Long> venueSpaceIds;

    public BookingSessionRequest() {
    }

    public LocalDateTime getStartAt() {
        return startAt;
    }

    public void setStartAt(LocalDateTime startAt) {
        this.startAt = startAt;
    }

    public LocalDateTime getEndAt() {
        return endAt;
    }

    public void setEndAt(LocalDateTime endAt) {
        this.endAt = endAt;
    }

    public List<Long> getVenueSpaceIds() {
        return venueSpaceIds;
    }

    public void setVenueSpaceIds(List<Long> venueSpaceIds) {
        this.venueSpaceIds = venueSpaceIds;
    }
}
