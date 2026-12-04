package com.springproject.EventManagement.Booking.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public class BookingSessionRequest {

    @NotNull(message = "Timing preset is required.")
    private Long timingPresetId;

    @NotNull(message = "Session date is required.")
    private LocalDate sessionDate;

    @NotEmpty(message = "At least one venue space must be allocated.")
    private List<@NotNull(message = "Venue space ID cannot be null.") Long> venueSpaceIds;

    public BookingSessionRequest() {
    }

    public Long getTimingPresetId() {
        return timingPresetId;
    }

    public void setTimingPresetId(Long timingPresetId) {
        this.timingPresetId = timingPresetId;
    }

    public LocalDate getSessionDate() {
        return sessionDate;
    }

    public void setSessionDate(LocalDate sessionDate) {
        this.sessionDate = sessionDate;
    }

    public List<Long> getVenueSpaceIds() {
        return venueSpaceIds;
    }

    public void setVenueSpaceIds(List<Long> venueSpaceIds) {
        this.venueSpaceIds = venueSpaceIds;
    }
}