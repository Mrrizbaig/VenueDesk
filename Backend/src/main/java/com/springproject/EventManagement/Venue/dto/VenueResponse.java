
package com.springproject.EventManagement.Venue.dto;

//DTO structure - this returns only below 4 fields to the frontend instead of the entire venue entity
//DTO creates a boundary between your database structure and your API contract.
public class VenueResponse {
    private Long id;
    private String name;
    private String description;
    private boolean active;

    //Constructor
    public VenueResponse(
            Long id,
            String name,
            String description,
            boolean active
    ) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.active = active;
    }


    // Getters
    public Long getId() {
        return id;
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
}
