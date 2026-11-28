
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
 * Fetches active spaces belonging to the selected venue.
 *
 * The backend validates that the venue exists and is active.
 * We use this endpoint rather than fetching all spaces because
 * inactive spaces must not be selectable for a new booking.
 */
export const getActiveVenueSpaces = async (
    venueId: number
): Promise<VenueSpaceResponse[]> => {
    const response = await api.get<VenueSpaceResponse[]>(
        `/api/venues/${venueId}/spaces`
    );

    return response.data;
};
