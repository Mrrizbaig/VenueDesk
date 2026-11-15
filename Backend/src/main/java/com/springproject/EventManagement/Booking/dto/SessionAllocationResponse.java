
package com.springproject.EventManagement.Booking.dto;

// Represents one venue space allocated to a booking session.
// We return only the required details instead of exposing the JPA entity.
public class SessionAllocationResponse {

    private Long id;
    private Long venueSpaceId;
    private String venueSpaceName;

    public SessionAllocationResponse(
            Long id,
            Long venueSpaceId,
            String venueSpaceName
    ) {
        this.id = id;
        this.venueSpaceId = venueSpaceId;
        this.venueSpaceName = venueSpaceName;
    }

    public Long getId() {
        return id;
    }

    public Long getVenueSpaceId() {
        return venueSpaceId;
    }

    public String getVenueSpaceName() {
        return venueSpaceName;
    }
}
