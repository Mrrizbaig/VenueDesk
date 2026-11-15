
package com.springproject.EventManagement.Venue.controller;

import com.springproject.EventManagement.Venue.dto.VenueResponse;
import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.service.VenueService;
import com.springproject.EventManagement.User.entity.User;
import com.springproject.EventManagement.User.entity.Role;
import com.springproject.EventManagement.User.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/venues")
public class VenueController {

    private final VenueService venueService;
    private final UserRepository userRepository;

    // Constructor injection keeps the controller dependent on the service and repository layers.
    public VenueController(
            VenueService venueService,
            UserRepository userRepository
    ) {
        this.venueService = venueService;
        this.userRepository = userRepository;
    }

    // Return only active venues for the existing venue-selection screen.
    @GetMapping
    public ResponseEntity<List<VenueResponse>> getActiveVenues() {

        List<VenueResponse> responses = venueService.getActiveVenues()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    // Return all venues belonging to the currently authenticated owner.
    @GetMapping("/my-venues")
    public ResponseEntity<List<VenueResponse>> getMyVenues() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        // Ensure the request has an authenticated user.
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return ResponseEntity.status(401).build();
        }

        // JWT subject contains the user's mobile number.
        String mobileNumber = authentication.getName();

        User user = userRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("Authenticated user not found.")
                );

        // Only owners can retrieve their owned venues through this endpoint.
        if (user.getRole() != Role.OWNER) {
            return ResponseEntity.status(403).build();
        }

        List<VenueResponse> responses = venueService
                .getOwnerVenues(user.getId())
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    // Retrieve a specific venue and convert it into an API response DTO.
    @GetMapping("/{venueId:\\d+}")
    public ResponseEntity<VenueResponse> getVenueById(
            @PathVariable Long venueId
    ) {

        Venue venue = venueService.getVenueById(venueId);
        return ResponseEntity.ok(convertToResponse(venue));
    }

    // Convert the venue entity into the API response DTO.
    private VenueResponse convertToResponse(Venue venue) {
        return new VenueResponse(
                venue.getId(),
                venue.getName(),
                venue.getDescription(),
                venue.isActive()
        );
    }
}
