
package com.springproject.EventManagement.Calendar.dto;

import com.springproject.EventManagement.Booking.dto.SessionAllocationResponse;
import com.springproject.EventManagement.Booking.entity.BookingSessionStatus;
import com.springproject.EventManagement.Booking.entity.BookingStatus;

import java.time.LocalDate;
import java.util.List;

/*
 * Represents one booking session displayed in the venue calendar.
 *
 * A single booking can contain multiple sessions, potentially on
 * different dates. Each session is therefore returned separately.
 *
 * CalendarService will construct this DTO by reading the BookingSession
 * entity, its associated Booking, TimingPreset and SessionAllocations.
 *
 * CalendarController returns these objects as part of the monthly
 * calendar API response. The frontend uses them to display booked
 * presets, customer details and allocated venue spaces.
 *
 * This DTO intentionally excludes startAt and endAt because the
 * calendar operates using named timing presets rather than time intervals.
 */
public class CalendarSessionResponse {

    // Identifies the individual session, not the overall booking.
    // Used by the frontend when identifying a particular calendar entry.
    private Long sessionId;

    // Human-readable booking reference for identifying the booking.
    private String bookingReference;

    // Customer associated with the booking.
    // Displayed in the selected date's booking details.
    private String customerName;

    // Event information helps the owner identify the purpose of the booking.
    private String eventType;
    private String eventName;

    // Date on which this particular session takes place.
    // CalendarService derives it from BookingSession.startAt.
    private LocalDate sessionDate;

    // Identifies the selected venue-specific timing preset.
    // The ID is useful for identifying the preset, while its name
    // is displayed in the calendar.
    private Long timingPresetId;
    private String timingPresetName;

    // Overall booking status distinguishes CONFIRMED, ON_HOLD,
    // CANCELLED, EXPIRED and COMPLETED bookings.
    private BookingStatus bookingStatus;

    // Individual session status determines whether this session
    // is still active or has been cancelled.
    private BookingSessionStatus sessionStatus;

    // Contains the venue spaces allocated to this session.
    // Reuses the existing DTO instead of introducing another
    // response class with duplicate venue-space information.
    private List<SessionAllocationResponse> allocations;

    /*
     * CalendarService calls this constructor when converting each
     * retrieved BookingSession entity into a calendar response.
     *
     * All values are supplied by the service layer, keeping this DTO
     * independent of repositories and business logic.
     */
    public CalendarSessionResponse(
            Long sessionId,
            String bookingReference,
            String customerName,
            String eventType,
            String eventName,
            LocalDate sessionDate,
            Long timingPresetId,
            String timingPresetName,
            BookingStatus bookingStatus,
            BookingSessionStatus sessionStatus,
            List<SessionAllocationResponse> allocations
    ) {
        this.sessionId = sessionId;
        this.bookingReference = bookingReference;
        this.customerName = customerName;
        this.eventType = eventType;
        this.eventName = eventName;
        this.sessionDate = sessionDate;
        this.timingPresetId = timingPresetId;
        this.timingPresetName = timingPresetName;
        this.bookingStatus = bookingStatus;
        this.sessionStatus = sessionStatus;
        this.allocations = allocations;
    }

    // Getters allow Jackson to serialize the response into JSON
    // when CalendarController returns it to the frontend.

    public Long getSessionId() {
        return sessionId;
    }

    public String getBookingReference() {
        return bookingReference;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getEventType() {
        return eventType;
    }

    public String getEventName() {
        return eventName;
    }

    public LocalDate getSessionDate() {
        return sessionDate;
    }

    public Long getTimingPresetId() {
        return timingPresetId;
    }

    public String getTimingPresetName() {
        return timingPresetName;
    }

    public BookingStatus getBookingStatus() {
        return bookingStatus;
    }

    public BookingSessionStatus getSessionStatus() {
        return sessionStatus;
    }

    public List<SessionAllocationResponse> getAllocations() {
        return allocations;
    }
}
