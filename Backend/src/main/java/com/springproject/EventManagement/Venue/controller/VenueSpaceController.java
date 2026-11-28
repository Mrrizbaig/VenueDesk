
package com.springproject.EventManagement.Venue.controller;

import com.springproject.EventManagement.Venue.dto.VenueSpaceResponse;
import com.springproject.EventManagement.Venue.entity.VenueSpace;
import com.springproject.EventManagement.Venue.service.VenueSpaceService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/venues/{venueId}/spaces")
public class VenueSpaceController {

    private final VenueSpaceService venueSpaceService;

    // Constructor injection of the venue-space business service.
    public VenueSpaceController(VenueSpaceService venueSpaceService) {

        this.venueSpaceService = venueSpaceService;
    }

    // Retrieve active spaces for operational screens.
    @GetMapping
    public ResponseEntity<List<VenueSpaceResponse>> getActiveSpaces(
            @PathVariable Long venueId
    ) {

        List<VenueSpaceResponse> responses =
                venueSpaceService.getActiveSpaces(venueId)
                        .stream()
                        .map(this::convertToResponse)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    // Retrieve all spaces, including inactive ones, for management screens.
    @GetMapping("/all")
    public ResponseEntity<List<VenueSpaceResponse>> getAllSpaces(
            @PathVariable Long venueId
    ) {

        List<VenueSpaceResponse> responses =
                venueSpaceService.getAllSpaces(venueId)
                        .stream()
                        .map(this::convertToResponse)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    // Convert the JPA entity into a controlled API response.
    private VenueSpaceResponse convertToResponse(VenueSpace space) {

        return new VenueSpaceResponse(
                space.getId(),
                space.getVenue().getId(),
                space.getName(),
                space.getDescription(),
                space.isActive(),
                space.getDisplayOrder()
        );
    }
}
