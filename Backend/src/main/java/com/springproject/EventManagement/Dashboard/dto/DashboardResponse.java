
package com.springproject.EventManagement.Dashboard.dto;

import java.util.List;

public class DashboardResponse {

    // Summary metrics displayed at the top of the dashboard.
    private long totalBookings;
    private long confirmedBookings;
    private long onHoldBookings;
    private long upcomingEvents;

    // Dashboard sections.
    private List<ScheduleItemResponse> todaysSchedule;
    private List<DashboardActivityResponse> recentActivities;

    public DashboardResponse(
            long totalBookings,
            long confirmedBookings,
            long onHoldBookings,
            long upcomingEvents,
            List<ScheduleItemResponse> todaysSchedule,
            List<DashboardActivityResponse> recentActivities
    ) {
        this.totalBookings = totalBookings;
        this.confirmedBookings = confirmedBookings;
        this.onHoldBookings = onHoldBookings;
        this.upcomingEvents = upcomingEvents;
        this.todaysSchedule = todaysSchedule;
        this.recentActivities = recentActivities;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public long getConfirmedBookings() {
        return confirmedBookings;
    }

    public long getOnHoldBookings() {
        return onHoldBookings;
    }

    public long getUpcomingEvents() {
        return upcomingEvents;
    }

    public List<ScheduleItemResponse> getTodaysSchedule() {
        return todaysSchedule;
    }

    public List<DashboardActivityResponse> getRecentActivities() {
        return recentActivities;
    }
}
