
package com.springproject.EventManagement.Calendar.controller;

import com.springproject.EventManagement.Calendar.dto.CalendarMonthResponse;
import com.springproject.EventManagement.Calendar.service.CalendarService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes calendar-related API endpoints.
 *
 * CalendarController handles HTTP requests and delegates calendar
 * data retrieval and business logic to CalendarService.
 */
@RestController
@RequestMapping("/api/venues/{venueId}/calendar")
public class CalendarController {

    private final CalendarService calendarService;

    // Constructor injection connects the controller to the service layer.
    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    /**
     * Retrieves the calendar data for a particular venue and month.
     *
     * Example:
     * GET /api/venues/1/calendar?year=2026&month=11
     *
     * The service validates venue access and assembles the monthly response.
     */
    @GetMapping
    public ResponseEntity<CalendarMonthResponse> getMonthlyCalendar(

            @PathVariable Long venueId,

            // Calendar year, for example 2026.
            @RequestParam int year,

            // Calendar month, from 1 (January) to 12 (December).
            @RequestParam int month
    ) {

        CalendarMonthResponse response =
                calendarService.getMonthlyCalendar(venueId, year, month);

        return ResponseEntity.ok(response);
    }
}
