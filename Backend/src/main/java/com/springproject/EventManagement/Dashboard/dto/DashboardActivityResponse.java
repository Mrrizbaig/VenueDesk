
package com.springproject.EventManagement.Dashboard.dto;

import com.springproject.EventManagement.Booking.entity.BookingStatus;

import java.time.LocalDateTime;

public class DashboardActivityResponse {

    private Long bookingId;
    private String bookingReference;
    private String customerName;
    private String customerMobile;
    private String eventType;
    private BookingStatus bookingStatus;
    private LocalDateTime createdAt;

    public DashboardActivityResponse(
            Long bookingId,
            String bookingReference,
            String customerName,
            String customerMobile,
            String eventType,
            BookingStatus bookingStatus,
            LocalDateTime createdAt
    ) {
        this.bookingId = bookingId;
        this.bookingReference = bookingReference;
        this.customerName = customerName;
        this.customerMobile = customerMobile;
        this.eventType = eventType;
        this.bookingStatus = bookingStatus;
        this.createdAt = createdAt;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public String getBookingReference() {
        return bookingReference;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerMobile() {
        return customerMobile;
    }

    public String getEventType() {
        return eventType;
    }

    public BookingStatus getBookingStatus() {
        return bookingStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
