
package com.springproject.EventManagement.Venue.service;

import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.repository.VenueRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VenueService {

    private final VenueRepository venueRepository;

    // Constructor injection ensures the repository is available to this service.
    public VenueService(VenueRepository venueRepository) {
        this.venueRepository = venueRepository;
    }

    // Create a new venue after checking that its name is not already registered.
    @Transactional
    public Venue createVenue(String name, String description) {

        // Basic input validation.
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Venue name is required.");
        }

        String trimmedName = name.trim();

        // Prevent duplicate venue names.
        if (venueRepository.existsByNameIgnoreCase(trimmedName)) {
            throw new IllegalArgumentException(
                    "A venue with this name already exists."
            );
        }

        Venue venue = new Venue();
        venue.setName(trimmedName);
        venue.setDescription(
                description == null || description.isBlank()
                        ? null
                        : description.trim()
        );

        // New venues are active by default in the entity.
        return venueRepository.save(venue);
    }

    // Retrieve all active venues for the venue-selection screen.
    @Transactional(readOnly = true)
    public List<Venue> getActiveVenues() {
        return venueRepository.findByActiveTrueOrderByNameAsc();
    }

    // Retrieve all venues belonging to a specific owner, including inactive ones.
    @Transactional(readOnly = true)
    public List<Venue> getOwnerVenues(Long ownerId) {

        if (ownerId == null) {
            throw new IllegalArgumentException("Owner ID is required.");
        }

        return venueRepository.findByOwnerIdOrderByNameAsc(ownerId);
    }

    // Retrieve a venue using its database ID.
    @Transactional(readOnly = true)
    public Venue getVenueById(Long venueId) {

        if (venueId == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        return venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Venue not found with ID: " + venueId
                        )
                );
    }
}
