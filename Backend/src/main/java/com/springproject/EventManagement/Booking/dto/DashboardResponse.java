
package com.springproject.EventManagement.Booking.dto;

import java.util.List;

/*
 * Aggregated response for the owner dashboard.
 *
 * The dashboard is divided into three independent sections:
 * 1. Upcoming confirmed bookings.
 * 2. Bookings currently on hold.
 * 3. Number of bookings completed during the current month.
 *
 * BookingResponse is reused so the dashboard and All Bookings endpoint
 * share the same booking data structure.
 */
public class DashboardResponse {

    private List<BookingResponse> upcomingConfirmedBookings;

    private List<BookingResponse> onHoldBookings;

    private long completedThisMonthCount;

    public DashboardResponse(
            List<BookingResponse> upcomingConfirmedBookings,
            List<BookingResponse> onHoldBookings,
            long completedThisMonthCount
    ) {
        this.upcomingConfirmedBookings = upcomingConfirmedBookings;
        this.onHoldBookings = onHoldBookings;
        this.completedThisMonthCount = completedThisMonthCount;
    }

    public List<BookingResponse> getUpcomingConfirmedBookings() {
        return upcomingConfirmedBookings;
    }

    public void setUpcomingConfirmedBookings(
            List<BookingResponse> upcomingConfirmedBookings
    ) {
        this.upcomingConfirmedBookings = upcomingConfirmedBookings;
    }

    public List<BookingResponse> getOnHoldBookings() {
        return onHoldBookings;
    }

    public void setOnHoldBookings(List<BookingResponse> onHoldBookings) {
        this.onHoldBookings = onHoldBookings;
    }

    public long getCompletedThisMonthCount() {
        return completedThisMonthCount;
    }

    public void setCompletedThisMonthCount(long completedThisMonthCount) {
        this.completedThisMonthCount = completedThisMonthCount;
    }
}
