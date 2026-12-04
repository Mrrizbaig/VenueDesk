
package com.springproject.EventManagement.Calendar.dto;

import com.springproject.EventManagement.Venue.dto.TimingPresetResponse;
import com.springproject.EventManagement.Venue.dto.VenueSpaceResponse;

import java.util.List;

/*
 * Represents the complete response for one venue's monthly calendar.
 *
 * CalendarService constructs this object after retrieving:
 * 1. Active venue spaces.
 * 2. Active timing presets.
 * 3. Booking sessions overlapping the requested month.
 *
 * CalendarController returns this DTO to the frontend as a single response.
 * The frontend uses it to render the monthly calendar and calculate
 * availability for each date, preset and venue space.
 */
public class CalendarMonthResponse {

    // Identifies which venue's calendar data was requested.
    private Long venueId;

    // Identifies the requested month.
    // These fields also allow the frontend to verify the displayed month.
    private int year;
    private int month;

    // All active spaces belonging to the selected venue.
    // Reuses the existing DTO to provide space names, IDs and display order.
    private List<VenueSpaceResponse> spaces;

    // All active timing presets configured for this venue.
    // The frontend uses these as the available booking categories.
    private List<TimingPresetResponse> timingPresets;

    // All relevant booking sessions within the requested month.
    // Each session includes its booking details and allocated spaces.
    private List<com.springproject.EventManagement.Calendar.dto.CalendarSessionResponse> sessions;

    /*
     * CalendarService calls this constructor after preparing all
     * calendar data. Keeping the response grouped here avoids making
     * separate frontend requests for spaces, presets and sessions.
     */
    public CalendarMonthResponse(
            Long venueId,
            int year,
            int month,
            List<VenueSpaceResponse> spaces,
            List<TimingPresetResponse> timingPresets,
            List<com.springproject.EventManagement.Calendar.dto.CalendarSessionResponse> sessions
    ) {
        this.venueId = venueId;
        this.year = year;
        this.month = month;
        this.spaces = spaces;
        this.timingPresets = timingPresets;
        this.sessions = sessions;
    }

    // Getters allow Jackson to serialize the response into JSON
    // when CalendarController returns it to the frontend.

    public Long getVenueId() {
        return venueId;
    }

    public int getYear() {
        return year;
    }

    public int getMonth() {
        return month;
    }

    public List<VenueSpaceResponse> getSpaces() {
        return spaces;
    }

    public List<TimingPresetResponse> getTimingPresets() {
        return timingPresets;
    }

    public List<com.springproject.EventManagement.Calendar.dto.CalendarSessionResponse> getSessions() {
        return sessions;
    }
}
