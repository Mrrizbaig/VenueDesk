
package com.springproject.EventManagement.Venue.dto;

import java.time.LocalTime;

public class TimingPresetResponse {
    private Long id;
    private Long venueId;
    private String name;
    private LocalTime startTime;
    private LocalTime endTime;
    private boolean active;

    public TimingPresetResponse(
            Long id,
            Long venueId,
            String name,
            LocalTime startTime,
            LocalTime endTime,
            boolean active
    ) {
        this.id = id;
        this.venueId = venueId;
        this.name = name;
        this.startTime = startTime;
        this.endTime = endTime;
        this.active = active;
    }

    public Long getId() {
        return id;
    }

    public Long getVenueId() {
        return venueId;
    }

    public String getName() {
        return name;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public boolean isActive() {
        return active;
    }
}
