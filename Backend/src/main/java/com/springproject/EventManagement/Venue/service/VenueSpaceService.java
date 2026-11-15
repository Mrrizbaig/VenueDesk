
package com.springproject.EventManagement.Venue.service;

import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.entity.VenueSpace;
import com.springproject.EventManagement.Venue.repository.VenueRepository;
import com.springproject.EventManagement.Venue.repository.VenueSpaceRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VenueSpaceService {

    private final VenueRepository venueRepository;
    private final VenueSpaceRepository venueSpaceRepository;

    // Constructor injection for accessing venues and their spaces.
    public VenueSpaceService(
            VenueRepository venueRepository,
            VenueSpaceRepository venueSpaceRepository
    ) {
        this.venueRepository = venueRepository;
        this.venueSpaceRepository = venueSpaceRepository;
    }

    // Create a new space under an existing active venue.
    @Transactional
    public VenueSpace createSpace(
            Long venueId,
            String name,
            String description,
            int displayOrder
    ) {

        if (venueId == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Space name is required.");
        }

        if (displayOrder < 0) {
            throw new IllegalArgumentException(
                    "Display order cannot be negative."
            );
        }

        String trimmedName = name.trim();

        // Retrieve the venue and verify that it exists.
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Venue not found with ID: " + venueId
                        )
                );

        // Inactive venues cannot receive new spaces.
        if (!venue.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot create a space under an inactive venue."
            );
        }

        // Prevent duplicate space names within the same venue.
        if (venueSpaceRepository.existsByVenueIdAndNameIgnoreCase(
                venueId,
                trimmedName
        )) {
            throw new IllegalArgumentException(
                    "A space with this name already exists in this venue."
            );
        }

        VenueSpace venueSpace = new VenueSpace();

        venueSpace.setVenue(venue);
        venueSpace.setName(trimmedName);
        venueSpace.setDescription(
                description == null || description.isBlank()
                        ? null
                        : description.trim()
        );

        venueSpace.setDisplayOrder(displayOrder);

        return venueSpaceRepository.save(venueSpace);
    }

    // Retrieve active spaces only when their parent venue is also active.
    @Transactional(readOnly = true)
    public List<VenueSpace> getActiveSpaces(Long venueId) {

        if (venueId == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        // Verify that the requested venue exists.
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Venue not found with ID: " + venueId
                        )
                );

        // Prevent access to operational spaces of inactive venues.
        if (!venue.isActive()) {
            throw new IllegalArgumentException(
                    "This venue is currently inactive."
            );
        }

        // Return only active spaces, in their configured display order.
        return venueSpaceRepository
                .findByVenueIdAndActiveTrueOrderByDisplayOrderAsc(venueId);
    }

    // Retrieve all spaces, including inactive ones, for management purposes.
    @Transactional(readOnly = true)
    public List<VenueSpace> getAllSpaces(Long venueId) {

        if (venueId == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        // Ensure the requested venue actually exists.
        venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Venue not found with ID: " + venueId
                        )
                );

        return venueSpaceRepository
                .findByVenueIdOrderByDisplayOrderAsc(venueId);
    }
}
