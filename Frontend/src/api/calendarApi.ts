
import api from "./axios";

import type { BookingStatus } from "./dashboardApi";

/**
 * One venue space allocated to a calendar booking session.
 * Matches the backend SessionAllocationResponse DTO.
 */
export interface CalendarAllocationResponse {
    id: number;
    venueSpaceId: number;
    venueSpaceName: string;
}

/**
 * One booking session displayed on the monthly calendar.
 * Matches the backend CalendarSessionResponse DTO.
 */
export interface CalendarSessionResponse {
    sessionId: number;
    bookingReference: string;
    customerName: string;
    eventType: string;
    eventName: string | null;
    sessionDate: string;

    timingPresetId: number | null;
    timingPresetName: string | null;

    bookingStatus: BookingStatus;
    sessionStatus: "ACTIVE" | "CANCELLED";

    allocations: CalendarAllocationResponse[];
}

/**
 * Active venue space returned with the monthly calendar.
 * Matches the backend VenueSpaceResponse DTO.
 */
export interface CalendarVenueSpaceResponse {
    id: number;
    venueId: number;
    name: string;
    description: string | null;
    active: boolean;
    displayOrder: number;
}

/**
 * Active timing preset returned with the monthly calendar.
 * Matches the existing backend TimingPresetResponse DTO.
 */
export interface CalendarTimingPresetResponse {
    id: number;
    venueId: number;
    name: string;
    startTime: string;
    endTime: string;
    active: boolean;
}

/**
 * Complete response for one venue and one calendar month.
 * Matches the backend CalendarMonthResponse DTO.
 */
export interface CalendarMonthResponse {
    venueId: number;
    year: number;
    month: number;
    spaces: CalendarVenueSpaceResponse[];
    timingPresets: CalendarTimingPresetResponse[];
    sessions: CalendarSessionResponse[];
}

/**
 * Fetches the monthly calendar for the selected venue.
 *
 * Endpoint:
 * GET /api/venues/{venueId}/calendar?year={year}&month={month}
 *
 * The shared Axios instance attaches the owner's JWT.
 * CalendarService validates venue access and returns the data.
 */
export const getMonthlyCalendar = async (
    venueId: number,
    year: number,
    month: number
): Promise<CalendarMonthResponse> => {
    const response = await api.get<CalendarMonthResponse>(
        `/api/venues/${venueId}/calendar`,
        {
            params: {
                year,
                month,
            },
        }
    );

    return response.data;
};
