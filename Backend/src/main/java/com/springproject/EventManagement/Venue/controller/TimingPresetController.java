
package com.springproject.EventManagement.Venue.controller;

import com.springproject.EventManagement.Venue.dto.TimingPresetResponse;
import com.springproject.EventManagement.Venue.entity.TimingPreset;
import com.springproject.EventManagement.Venue.service.TimingPresetService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/venues/{venueId}/timing-presets")
public class TimingPresetController {

    private final TimingPresetService timingPresetService;

    // Constructor injection keeps the controller dependent on the service layer.
    public TimingPresetController(TimingPresetService timingPresetService) {
        this.timingPresetService = timingPresetService;
    }

    // Retrieve active presets for operational booking screens.
    @GetMapping
    public ResponseEntity<List<TimingPresetResponse>> getActivePresets(
            @PathVariable Long venueId
    ) {

        List<TimingPresetResponse> responses =
                timingPresetService.getActivePresets(venueId)
                        .stream()
                        .map(this::convertToResponse)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    // Retrieve all presets, including inactive ones, for owner management.
    @GetMapping("/all")
    public ResponseEntity<List<TimingPresetResponse>> getAllPresets(
            @PathVariable Long venueId
    ) {

        List<TimingPresetResponse> responses =
                timingPresetService.getAllPresets(venueId)
                        .stream()
                        .map(this::convertToResponse)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    // Convert the JPA entity into a controlled API response.
    private TimingPresetResponse convertToResponse(TimingPreset preset) {

        return new TimingPresetResponse(
                preset.getId(),
                preset.getVenue().getId(),
                preset.getName(),
                preset.getStartTime(),
                preset.getEndTime(),
                preset.isActive()
        );
    }
}