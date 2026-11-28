
import api from "./axios";
import type {
    BookingResponse,
    BookingStatus,
} from "./dashboardApi";

/**
 * Matches the backend BookingPageResponse DTO.
 * The content contains one page of bookings, not the complete dataset.
 */
export interface BookingPageResponse {
    content: BookingResponse[];
    currentPage: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    last: boolean;
}

/**
 * Filters supported by GET /api/bookings.
 *
 * sessionStart and sessionEnd are ISO LocalDateTime strings.
 * The backend treats the end boundary as exclusive.
 */
export interface BookingSearchParams {
    venueId: number;
    status?: BookingStatus;
    search?: string;
    sessionStart?: string;
    sessionEnd?: string;
    page?: number;
    size?: number;
}

/**
 * Customer details supplied when creating a new customer
 * as part of a booking.
 *
 * This matches the backend CustomerRequest DTO.
 */
export interface CustomerRequest {
    fullName: string;
    mobileNumber: string;
    email?: string | null;
    address?: string | null;
}

/**
 * One event session within a booking.
 *
 * startAt and endAt must be ISO LocalDateTime strings.
 * venueSpaceIds identifies the spaces allocated to this session.
 */
export interface BookingSessionRequest {
    startAt: string;
    endAt: string;
    venueSpaceIds: number[];
}

/**
 * Request body accepted by POST /api/bookings.
 *
 * Exactly one of customerId or newCustomer must be supplied.
 * The backend validates the booking status, hold expiry,
 * session timings, venue spaces, and availability.
 */
export interface BookingRequest {
    customerId?: number | null;
    newCustomer?: CustomerRequest | null;
    venueId: number;
    eventType: string;
    eventName?: string | null;
    eventDetails?: string | null;
    expectedGuestCount: number;
    status?: BookingStatus;
    holdExpiresAt?: string | null;
    sessions: BookingSessionRequest[];
}

/**
 * Fetches a filtered, paginated list of bookings for a venue.
 *
 * Authentication is handled by the shared Axios interceptor.
 * Pagination defaults are also enforced by the backend.
 */
export const getAllBookings = async (
    params: BookingSearchParams
): Promise<BookingPageResponse> => {
    const response = await api.get<BookingPageResponse>(
        "/api/bookings",
        {
            params: {
                venueId: params.venueId,
                status: params.status,
                search: params.search,
                sessionStart: params.sessionStart,
                sessionEnd: params.sessionEnd,
                page: params.page ?? 0,
                size: params.size ?? 10,
            },
        }
    );

    return response.data;
};

/**
 * Creates a booking through the existing backend booking workflow.
 *
 * The backend handles customer creation, venue-space locking,
 * availability validation, and persistence transactionally.
 * Do not create the customer through a separate API call first.
 */
export const createBooking = async (
    request: BookingRequest
): Promise<BookingResponse> => {
    const response = await api.post<BookingResponse>(
        "/api/bookings",
        request
    );

    return response.data;

};
