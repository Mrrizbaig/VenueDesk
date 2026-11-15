
package com.springproject.EventManagement.Venue.repository;

import com.springproject.EventManagement.Venue.entity.TimingPreset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimingPresetRepository extends JpaRepository<TimingPreset, Long> {

    // Retrieve active presets for a specific venue.
    List<TimingPreset> findByVenueIdAndActiveTrueOrderByStartTimeAsc(Long venueId);

    // Retrieve all presets, including inactive ones, for owner management.
    List<TimingPreset> findByVenueIdOrderByStartTimeAsc(Long venueId);

    // Prevent duplicate preset names within the same venue.
    boolean existsByVenueIdAndNameIgnoreCase(Long venueId, String name);
}
