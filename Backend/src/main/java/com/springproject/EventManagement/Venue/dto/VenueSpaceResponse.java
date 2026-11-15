package com.springproject.EventManagement.Venue.dto;

public class VenueSpaceResponse {
    private Long id;
    private Long venueId;
    private String name;
    private String description;
    private boolean active;
    private int displayOrder;

    //Constructor
    public VenueSpaceResponse(
            Long id,
            Long venueId,
            String name,
            String description,
            boolean active,
            int displayOrder
    ) {
        this.id = id;
        this.venueId = venueId;
        this.name = name;
        this.description = description;
        this.active = active;
        this.displayOrder = displayOrder;
    }

    // getters
    public Long getId() {
        return id;
    }

    public Long getVenueId() {
        return venueId;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public boolean isActive() {
        return active;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }
}