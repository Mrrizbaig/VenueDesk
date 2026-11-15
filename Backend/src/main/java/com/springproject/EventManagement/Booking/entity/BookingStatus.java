
package com.springproject.EventManagement.Booking.entity;

public enum BookingStatus {
    // We'll enforce these transitions in the service layer, not inside the enum.
    // Booking is temporarily reserved until its configured expiry.
    ON_HOLD,

    // Booking has been formally accepted.
    CONFIRMED,

    // Booking was cancelled.
    CANCELLED,

    // An ON_HOLD booking passed its expiry time.
    EXPIRED,

    // All remaining active sessions have been completed.
    COMPLETED
}
