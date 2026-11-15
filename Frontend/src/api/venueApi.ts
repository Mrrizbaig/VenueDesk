
import api from "./axios";

export interface VenueResponse {
    id: number;
    name: string;
    description: string | null;
    active: boolean;
}

// Fetch all venues belonging to the authenticated owner.
export const getMyVenues = async (): Promise<VenueResponse[]> => {
    const response = await api.get<VenueResponse[]>("/api/venues/my-venues");
    return response.data;

    //Venue-related requests belong in venueApi.ts, while dashboard metrics and
    // booking-related dashboard data remain in dashboardApi.ts.
    // This keeps the API layer organized.
};
