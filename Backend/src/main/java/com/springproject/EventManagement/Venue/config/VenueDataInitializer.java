
package com.springproject.EventManagement.Venue.config;

import com.springproject.EventManagement.Venue.entity.TimingPreset;
import com.springproject.EventManagement.Venue.entity.Venue;
import com.springproject.EventManagement.Venue.entity.VenueSpace;

import com.springproject.EventManagement.Venue.repository.TimingPresetRepository;
import com.springproject.EventManagement.Venue.repository.VenueRepository;
import com.springproject.EventManagement.Venue.repository.VenueSpaceRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;

@Component
public class VenueDataInitializer implements CommandLineRunner {

    private final VenueRepository venueRepository;
    private final VenueSpaceRepository venueSpaceRepository;
    private final TimingPresetRepository timingPresetRepository;

    public VenueDataInitializer(
            VenueRepository venueRepository,
            VenueSpaceRepository venueSpaceRepository,
            TimingPresetRepository timingPresetRepository
    ) {
        this.venueRepository = venueRepository;
        this.venueSpaceRepository = venueSpaceRepository;
        this.timingPresetRepository = timingPresetRepository;
    }

    // Spring Boot executes this method automatically during application startup.
    // The transaction keeps the initial data setup consistent.
    @Override
    @Transactional
    public void run(String... args) {

        // Create or retrieve Sudarshan Convention Hall.
        Venue sudarshan = getOrCreateVenue(
                "Sudarshan Convention Hall",
                "Convention hall with three independently bookable floors.",
                true
        );

        // Create its three independently bookable spaces.
        createSpaceIfMissing(sudarshan, "Ground Floor", 1);
        createSpaceIfMissing(sudarshan, "First Floor", 2);
        createSpaceIfMissing(sudarshan, "Second Floor", 3);

        // Create or retrieve Imperial Garden Function Hall.
        Venue imperial = getOrCreateVenue(
                "Imperial Garden Function Hall",
                "Combined wedding and reception hall with open lawn.",
                false
        );

        // The hall and lawn are treated as one independently bookable space.
        createSpaceIfMissing(imperial, "Combined Hall + Lawn", 1);

        // Seed initial timing presets for both venues.
        createTimingPresetIfMissing(
                sudarshan, "Morning",
                LocalTime.of(9, 0), LocalTime.of(14, 0)
        );

        createTimingPresetIfMissing(
                sudarshan, "Evening",
                LocalTime.of(18, 0), LocalTime.of(23, 0)
        );

        createTimingPresetIfMissing(
                imperial, "Morning",
                LocalTime.of(9, 0), LocalTime.of(14, 0)
        );

        createTimingPresetIfMissing(
                imperial, "Evening",
                LocalTime.of(18, 0), LocalTime.of(23, 0)
        );
    }

    // Find an existing venue or create it if it does not exist.
    // Existing venue settings are deliberately not overwritten.
    private Venue getOrCreateVenue(
            String name,
            String description,
            boolean active
    ) {

        return venueRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> {

                    Venue venue = new Venue();

                    venue.setName(name);
                    venue.setDescription(description);
                    venue.setActive(active);

                    return venueRepository.save(venue);
                });
    }

    // Create a space only when its name does not already exist within the venue.
    private void createSpaceIfMissing(
            Venue venue,
            String name,
            int displayOrder
    ) {

        boolean alreadyExists =
                venueSpaceRepository.existsByVenueIdAndNameIgnoreCase(
                        venue.getId(),
                        name
                );

        if (alreadyExists) {
            return;
        }

        VenueSpace space = new VenueSpace();

        space.setVenue(venue);
        space.setName(name);
        space.setActive(true);
        space.setDisplayOrder(displayOrder);

        venueSpaceRepository.save(space);
    }

    // Create a timing preset only when its name does not already exist
    // within the specified venue.
    // Existing presets are never overwritten on application restart.
    private void createTimingPresetIfMissing(
            Venue venue,
            String name,
            LocalTime startTime,
            LocalTime endTime
    ) {

        boolean alreadyExists =
                timingPresetRepository.existsByVenueIdAndNameIgnoreCase(
                        venue.getId(),
                        name
                );

        if (alreadyExists) {
            return;
        }

        TimingPreset preset = new TimingPreset();

        preset.setVenue(venue);
        preset.setName(name);
        preset.setStartTime(startTime);
        preset.setEndTime(endTime);
        preset.setActive(true);

        timingPresetRepository.save(preset);
    }
}
