
/*
 * ============================================================
 * DASHBOARD API
 * ============================================================
 *
 * This file contains:
 * 1. TypeScript interfaces matching backend response DTOs.
 * 2. Functions for communicating with dashboard endpoints.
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
// SESSION ALLOCATION RESPONSE
// ============================================================

/*
 * Matches the backend SessionAllocationResponse DTO.
 *
 * Represents one venue space allocated to a booking session.
 */
export interface SessionAllocationResponse {
    id: number;
    venueSpaceId: number;
    venueSpaceName: string;
}

// ============================================================
// BOOKING SESSION RESPONSE
// ============================================================

/*
 * Matches the backend BookingSessionResponse DTO.
 *
 * A booking can contain multiple sessions, and each session
 * can contain multiple venue-space allocations.
 */
export interface BookingSessionResponse {
    id: number;
    startAt: string;
    endAt: string;
    status: string;
    allocations: SessionAllocationResponse[];
}

// ============================================================
// BOOKING RESPONSE
// ============================================================

/*
 * Matches the backend BookingResponse DTO exactly.
 *
 * This interface is shared by the dashboard sections and
 * can also be reused by future booking-related API functions.
 */
export interface BookingResponse {
    id: number;
    bookingReference: string;

    customerId: number;
    customerName: string;
    customerMobile: string;

    venueId: number;
    venueName: string;

    createdByName: string;

    eventType: string;
    eventName: string | null;
    eventDetails: string | null;
    expectedGuestCount: number;

    status: BookingStatus;
    holdExpiresAt: string | null;

    createdAt: string;
    updatedAt: string;

    sessions: BookingSessionResponse[];
}

// ============================================================
// NEW DASHBOARD RESPONSE
// ============================================================

/*
 * Matches the backend DashboardResponse DTO.
 *
 * GET /api/bookings/dashboard
 *
 * The dashboard contains:
 * 1. Upcoming confirmed bookings.
 * 2. On-hold bookings.
 * 3. Completed booking count for the current month.
 */
export interface BookingDashboardResponse {
    upcomingConfirmedBookings: BookingResponse[];
    onHoldBookings: BookingResponse[];
    completedThisMonthCount: number;
}

// ============================================================
// GET BOOKING DASHBOARD
// ============================================================

/*
 * Retrieves the new dashboard data for the selected venue.
 *
 * API Endpoint:
 * GET /api/bookings/dashboard?venueId={venueId}
 *
 * Parameters:
 * venueId - ID of the currently selected venue.
 *
 * Returns:
 * BookingDashboardResponse containing upcoming bookings,
 * on-hold bookings and the monthly completed count.
 */
export async function getBookingDashboard(
    venueId: number
): Promise<BookingDashboardResponse> {

    const response = await api.get<BookingDashboardResponse>(
        "/api/bookings/dashboard",
        {
            params: {
                venueId,
            },
        }
    );

    return response.data;
}


// ============================================================
// LEGACY DASHBOARD TYPES
// ============================================================

/*
 * These interfaces are temporarily retained because the
 * existing DashboardPage.tsx still uses the old dashboard API.
 *
 * They will be removed when DashboardPage is migrated to
 * BookingDashboardResponse.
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

export interface DashboardActivityResponse {
    bookingId: number;
    bookingReference: string;
    customerName: string;
    customerMobile: string;
    eventType: string;
    bookingStatus: BookingStatus;
    createdAt: string;
}

export interface DashboardResponse {
    totalBookings: number;
    confirmedBookings: number;
    onHoldBookings: number;
    upcomingEvents: number;

    todaysSchedule: ScheduleItemResponse[];
    recentActivities: DashboardActivityResponse[];
}

// ============================================================
// LEGACY DASHBOARD API
// ============================================================

/*
 * Retained temporarily for the existing DashboardPage.
 * The new dashboard integration will replace its usage.
 */
export async function getDashboardOverview(
    venueId: number
): Promise<DashboardResponse> {

    const response = await api.get<DashboardResponse>(
        `/api/dashboard/venues/${venueId}/overview`
    );

    return response.data;
}
