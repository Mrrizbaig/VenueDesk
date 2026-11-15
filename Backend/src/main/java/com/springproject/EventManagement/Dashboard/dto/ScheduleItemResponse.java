
package com.springproject.EventManagement.Dashboard.dto;

import com.springproject.EventManagement.Booking.entity.BookingStatus;

import java.time.LocalDateTime;

public class ScheduleItemResponse {

    private Long bookingId;
    private String bookingReference;
    private String customerName;
    private String customerMobile;
    private String eventType;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private BookingStatus bookingStatus;

    public ScheduleItemResponse(
            Long bookingId,
            String bookingReference,
            String customerName,
            String customerMobile,
            String eventType,
            LocalDateTime startAt,
            LocalDateTime endAt,
            BookingStatus bookingStatus
    ) {
        this.bookingId = bookingId;
        this.bookingReference = bookingReference;
        this.customerName = customerName;
        this.customerMobile = customerMobile;
        this.eventType = eventType;
        this.startAt = startAt;
        this.endAt = endAt;
        this.bookingStatus = bookingStatus;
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

    public LocalDateTime getStartAt() {
        return startAt;
    }

    public LocalDateTime getEndAt() {
        return endAt;
    }

    public BookingStatus getBookingStatus() {
        return bookingStatus;
    }
}
