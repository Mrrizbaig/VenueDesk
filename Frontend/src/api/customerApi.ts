
import api from "./axios";

/**
 * Matches the backend CustomerResponse DTO.
 * Optional customer fields can be null when they are not provided.
 */
export interface CustomerResponse {
    id: number;
    fullName: string;
    mobileNumber: string;
    email: string | null;
    address: string | null;
    createdAt: string;
}

/**
 * Searches for a customer using an exact mobile-number match.
 * The backend trims the supplied mobile number before searching.
 */
export const searchCustomersByMobileNumber = async (
    mobileNumber: string
): Promise<CustomerResponse[]> => {
    const response = await api.get<CustomerResponse[]>(
        "/api/customers/search/mobile",
        {
            params: {
                mobileNumber: mobileNumber.trim(),
            },
        }
    );

    return response.data;
};

/**
 * Searches customers by a partial, case-insensitive name match.
 */
export const searchCustomersByName = async (
    name: string
): Promise<CustomerResponse[]> => {
    const response = await api.get<CustomerResponse[]>(
        "/api/customers/search/name",
        {
            params: {
                name: name.trim(),
            },
        }
    );

    return response.data;
};
