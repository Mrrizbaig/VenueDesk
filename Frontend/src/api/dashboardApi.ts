
/*
 * ============================================================
 * DASHBOARD API
 * ============================================================
 *
 * This file contains:
 * 1. TypeScript interfaces for dashboard responses.
 * 2. Functions to communicate with dashboard endpoints.
 *
 * All requests use the shared Axios instance, which
 * automatically attaches the authenticated user's JWT.
 */

// Import the shared Axios instance.
import api from "./axios";

// ============================================================
// BOOKING STATUS
// ============================================================

/*
 * Represents the booking lifecycle statuses supported
 * by the Spring Boot backend.
 */
export type BookingStatus =
    | "ON_HOLD"
    | "CONFIRMED"
    | "CANCELLED"
    | "EXPIRED"
    | "COMPLETED";

// ============================================================
// SCHEDULE ITEM RESPONSE
// ============================================================

/*
 * Represents one individual session displayed in
 * the Today's Schedule section.
 */
export interface ScheduleItemResponse {
    bookingId: number;
    bookingReference: string;
    customerName: string;
    customerMobile: string;
    eventType: string;
    startAt: string;
    endAt: string;
    bookingStatus: BookingStatus;
}

// ============================================================
// DASHBOARD ACTIVITY RESPONSE
// ============================================================

/*
 * Represents a recently created booking displayed
 * in the Recent Activity section.
 */
export interface DashboardActivityResponse {
    bookingId: number;
    bookingReference: string;
    customerName: string;
    customerMobile: string;
    eventType: string;
    bookingStatus: BookingStatus;
    createdAt: string;
}

// ============================================================
// DASHBOARD OVERVIEW RESPONSE
// ============================================================

/*
 * Represents the complete dashboard overview returned
 * by the Spring Boot backend.
 */
export interface DashboardResponse {
    totalBookings: number;
    confirmedBookings: number;
    onHoldBookings: number;
    upcomingEvents: number;

    todaysSchedule: ScheduleItemResponse[];
    recentActivities: DashboardActivityResponse[];
}

// ============================================================
// GET DASHBOARD OVERVIEW
// ============================================================

/*
 * Retrieves dashboard information for the selected venue.
 *
 * API Endpoint:
 * GET /api/dashboard/venues/{venueId}/overview
 *
 * Parameters:
 * venueId - ID of the currently selected venue.
 *
 * Returns:
 * DashboardResponse containing summary metrics,
 * today's schedule and recent booking activity.
 */
export async function getDashboardOverview(
    venueId: number
): Promise<DashboardResponse> {

    const response = await api.get<DashboardResponse>(
        `/api/dashboard/venues/${venueId}/overview`
    );

    return response.data;
}
