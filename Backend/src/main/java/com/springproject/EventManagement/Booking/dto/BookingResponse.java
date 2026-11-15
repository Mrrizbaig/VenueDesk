
package com.springproject.EventManagement.Booking.dto;

import com.springproject.EventManagement.Booking.entity.BookingStatus;

import java.time.LocalDateTime;
import java.util.List;

public class BookingResponse {

    private Long id;
    private String bookingReference;

    private Long customerId;
    private String customerName;
    private String customerMobile;

    private Long venueId;
    private String venueName;

    private String createdByName;

    private String eventType;
    private String eventName;
    private String eventDetails;
    private Integer expectedGuestCount;

    private BookingStatus status;
    private LocalDateTime holdExpiresAt;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // One booking can contain multiple sessions.
    private List<BookingSessionResponse> sessions;

    public BookingResponse(
            Long id,
            String bookingReference,
            Long customerId,
            String customerName,
            String customerMobile,
            Long venueId,
            String venueName,
            String createdByName,
            String eventType,
            String eventName,
            String eventDetails,
            Integer expectedGuestCount,
            BookingStatus status,
            LocalDateTime holdExpiresAt,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            List<BookingSessionResponse> sessions
    ) {
        this.id = id;
        this.bookingReference = bookingReference;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerMobile = customerMobile;
        this.venueId = venueId;
        this.venueName = venueName;
        this.createdByName = createdByName;
        this.eventType = eventType;
        this.eventName = eventName;
        this.eventDetails = eventDetails;
        this.expectedGuestCount = expectedGuestCount;
        this.status = status;
        this.holdExpiresAt = holdExpiresAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.sessions = sessions;
    }

    public Long getId() {
        return id;
    }

    public String getBookingReference() {
        return bookingReference;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerMobile() {
        return customerMobile;
    }

    public Long getVenueId() {
        return venueId;
    }

    public String getVenueName() {
        return venueName;
    }

    public String getCreatedByName() {
        return createdByName;
    }

    public String getEventType() {
        return eventType;
    }

    public String getEventName() {
        return eventName;
    }

    public String getEventDetails() {
        return eventDetails;
    }

    public Integer getExpectedGuestCount() {
        return expectedGuestCount;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public LocalDateTime getHoldExpiresAt() {
        return holdExpiresAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public List<BookingSessionResponse> getSessions() {
        return sessions;
    }
}
