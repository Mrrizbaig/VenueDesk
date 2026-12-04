
import api from "./axios";

/**
 * Matches the backend VenueSpaceResponse DTO.
 * Only active spaces are returned by the endpoint used below.
 */
export interface VenueSpaceResponse {
    id: number;
    venueId: number;
    name: string;
    description: string | null;
    active: boolean;
    displayOrder: number;
}

/**
 * Matches the backend TimingPresetResponse DTO.
 * Timing presets define the start and end times for a booking session.
 */
export interface TimingPresetResponse {
    id: number;
    venueId: number;
    name: string;
    startTime: string;
    endTime: string;
    active: boolean;
}

/**
 * Fetches active spaces belonging to the selected venue.
 *
 * The backend validates that the venue exists and is active.
 * Inactive spaces must not be selectable for a new booking.
 */
export const getActiveVenueSpaces = async (
    venueId: number
): Promise<VenueSpaceResponse[]> => {
    const response = await api.get<VenueSpaceResponse[]>(
        `/api/venues/${venueId}/spaces`
    );

    return response.data;
};

/**
 * Fetches active timing presets for the selected venue.
 *
 * The booking form uses these presets instead of allowing
 * users to enter arbitrary start and end times.
 */
export const getActiveTimingPresets = async (
    venueId: number
): Promise<TimingPresetResponse[]> => {
    const response = await api.get<TimingPresetResponse[]>(
        `/api/venues/${venueId}/timing-presets`
    );

    return response.data;
};
