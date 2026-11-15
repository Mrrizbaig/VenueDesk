
package com.springproject.EventManagement.Booking.dto;

import com.springproject.EventManagement.Booking.entity.BookingStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public class BookingRequest {

    /*
     * CUSTOMER SELECTION
     *
     * The owner can either:
     * 1. Select an existing customer using customerId.
     * 2. Enter new customer details using newCustomer.
     *
     * Exactly one of these fields must be provided.
     * This mutual-exclusion rule will be enforced in BookingService.
     */

    // ID of an existing customer selected by the owner.
    private Long customerId;

    // Details of a new customer created as part of this booking.
    // @Valid ensures CustomerRequest's validation rules are applied.
    @Valid
    private CustomerRequest newCustomer;

    // Venue where the event will take place.
    @NotNull(message = "Venue ID is required.")
    private Long venueId;

    @NotBlank(message = "Event type is required.")
    @Size(max = 80, message = "Event type cannot exceed 80 characters.")
    private String eventType;

    @Size(max = 150, message = "Event name cannot exceed 150 characters.")
    private String eventName;

    @Size(max = 1000, message = "Event details cannot exceed 1000 characters.")
    private String eventDetails;

    @NotNull(message = "Expected guest count is required.")
    @Positive(message = "Expected guest count must be greater than zero.")
    private Integer expectedGuestCount;

    // Defaults to CONFIRMED when not supplied.
    // BookingService enforces role-based booking permissions.
    private BookingStatus status = BookingStatus.CONFIRMED;

    // Required only when creating an ON_HOLD booking.
    private LocalDateTime holdExpiresAt;

    // One booking can contain multiple independently scheduled sessions.
    @NotNull(message = "At least one session is required.")
    @Size(min = 1, message = "A booking must contain at least one session.")
    @Valid
    private List<BookingSessionRequest> sessions;

    public BookingRequest() {
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public CustomerRequest getNewCustomer() {
        return newCustomer;
    }

    public void setNewCustomer(CustomerRequest newCustomer) {
        this.newCustomer = newCustomer;
    }

    public Long getVenueId() {
        return venueId;
    }

    public void setVenueId(Long venueId) {
        this.venueId = venueId;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public String getEventDetails() {
        return eventDetails;
    }

    public void setEventDetails(String eventDetails) {
        this.eventDetails = eventDetails;
    }

    public Integer getExpectedGuestCount() {
        return expectedGuestCount;
    }

    public void setExpectedGuestCount(Integer expectedGuestCount) {
        this.expectedGuestCount = expectedGuestCount;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public LocalDateTime getHoldExpiresAt() {
        return holdExpiresAt;
    }

    public void setHoldExpiresAt(LocalDateTime holdExpiresAt) {
        this.holdExpiresAt = holdExpiresAt;
    }

    public List<BookingSessionRequest> getSessions() {
        return sessions;
    }

    public void setSessions(List<BookingSessionRequest> sessions) {
        this.sessions = sessions;
    }
}
