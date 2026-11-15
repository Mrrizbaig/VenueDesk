
package com.springproject.EventManagement.Venue.service;

import com.springproject.EventManagement.Venue.entity.TimingPreset;
import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.repository.TimingPresetRepository;
import com.springproject.EventManagement.Venue.repository.VenueRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;

@Service
public class TimingPresetService {

    private final TimingPresetRepository timingPresetRepository;
    private final VenueRepository venueRepository;

    // Constructor injection for both repositories.
    public TimingPresetService(
            TimingPresetRepository timingPresetRepository,
            VenueRepository venueRepository
    ) {
        this.timingPresetRepository = timingPresetRepository;
        this.venueRepository = venueRepository;
    }

    // Create a timing preset for a specific venue.
    @Transactional
    public TimingPreset createPreset(
            Long venueId,
            String name,
            LocalTime startTime,
            LocalTime endTime
    ) {

        // Validate the venue ID.
        if (venueId == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        // Validate the preset name.
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Preset name is required.");
        }

        // Validate the timing values.
        if (startTime == null || endTime == null) {
            throw new IllegalArgumentException("Start time and end time are required.");
        }

        // A preset must have a positive time duration.
        // Overnight presets are intentionally not supported in this version.
        if (!startTime.isBefore(endTime)) {
            throw new IllegalArgumentException(
                    "Start time must be earlier than end time."
            );
        }

        // Make sure the parent venue exists.
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Venue not found.")
                );

        // Do not allow new presets for inactive venues.
        if (!venue.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot create a preset for an inactive venue."
            );
        }

        String trimmedName = name.trim();

        // Prevent duplicate preset names within the same venue.
        if (timingPresetRepository.existsByVenueIdAndNameIgnoreCase(
                venueId, trimmedName
        )) {
            throw new IllegalArgumentException(
                    "A timing preset with this name already exists."
            );
        }

        TimingPreset preset = new TimingPreset();
        preset.setVenue(venue);
        preset.setName(trimmedName);
        preset.setStartTime(startTime);
        preset.setEndTime(endTime);

        return timingPresetRepository.save(preset);
    }

    // Retrieve active presets for operational booking screens.
    @Transactional(readOnly = true)
    public List<TimingPreset> getActivePresets(Long venueId) {

        validateVenueExists(venueId);

        return timingPresetRepository
                .findByVenueIdAndActiveTrueOrderByStartTimeAsc(venueId);
    }

    // Retrieve all presets, including inactive ones, for owner management.
    @Transactional(readOnly = true)
    public List<TimingPreset> getAllPresets(Long venueId) {

        validateVenueExists(venueId);

        return timingPresetRepository
                .findByVenueIdOrderByStartTimeAsc(venueId);
    }

    // Reusable venue validation for read operations.
    private void validateVenueExists(Long venueId) {

        if (venueId == null) {
            throw new IllegalArgumentException("Venue ID is required.");
        }

        if (!venueRepository.existsById(venueId)) {
            throw new IllegalArgumentException("Venue not found.");
        }
    }
}
