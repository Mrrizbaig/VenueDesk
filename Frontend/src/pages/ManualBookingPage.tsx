import { useEffect, useRef, useState } from "react";
import {
    useLocation,
    useNavigate,
    useOutletContext,
} from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    CalendarDays,
    CheckCircle2,
    Loader2,
    Plus,
    Search,
    Trash2,
    UserRound,
    Users,
} from "lucide-react";

import {
    createBooking,
    type BookingRequest,
} from "@/api/bookingApi";

import {
    searchCustomersByMobileNumber,
    searchCustomersByName,
    type CustomerResponse,
} from "@/api/customerApi";

import {
    getActiveTimingPresets,
    getActiveVenueSpaces,
    type TimingPresetResponse,
    type VenueSpaceResponse,
} from "@/api/venueSpaceApi";

import type { BookingStatus } from "@/api/dashboardApi";

interface DashboardOutletContext {
    selectedVenueId: number | null;
}

interface CalendarNavigationState {
    sessionDate?: string;
}

interface SessionForm {
    id: number;
    sessionDate: string;
    timingPresetId: number | null;
    venueSpaceIds: number[];
}

type CustomerMode = "EXISTING" | "NEW";
type CustomerSearchMode = "MOBILE" | "NAME";

const EVENT_TYPES = [
    { value: "BIRTHDAY", label: "Birthday" },
    { value: "NIKAH", label: "Nikah" },
    { value: "VALIMA", label: "Valima" },
    { value: "WEDDING", label: "Wedding" },
    { value: "RECEPTION", label: "Reception" },
    { value: "ENGAGEMENT", label: "Engagement" },
    { value: "ANNIVERSARY", label: "Anniversary" },
    { value: "CORPORATE_EVENT", label: "Corporate Event" },
    { value: "CONFERENCE", label: "Conference" },
    { value: "BABY_SHOWER", label: "Baby Shower" },
    { value: "AQIQAH", label: "Haqiqa" },
    { value: "OTHER", label: "Other" },
] as const;

const INPUT_CLASS =
    "h-12 w-full rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] px-3 text-sm text-[#4A0712] outline-none transition placeholder:text-[#B9A99A] focus:border-[#B08B52] focus:ring-2 focus:ring-[#B08B52]/10 disabled:cursor-not-allowed disabled:opacity-60";

const TEXTAREA_CLASS =
    "min-h-24 w-full rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] px-3 py-3 text-sm text-[#4A0712] outline-none transition placeholder:text-[#B9A99A] focus:border-[#B08B52] focus:ring-2 focus:ring-[#B08B52]/10";

const LABEL_CLASS =
    "mb-2 block text-sm font-medium text-[#806F64]";

function getCurrentLocalDateTime(): string {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getTodayLocalDate(): string {
    return getCurrentLocalDateTime().slice(0, 10);
}

/** Converts YYYY-MM-DD to the date format shown in the form. */
function formatDateForDisplay(isoDate: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
        return "";
    }

    const [year, month, day] = isoDate.split("-");
    return day + "/" + month + "/" + year;
}

/** Parses DD/MM/YYYY strictly and returns YYYY-MM-DD for the API. */
function parseDisplayDate(value: string): string | null {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());

    if (!match) {
        return null;
    }

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return (
        String(year).padStart(4, "0") + "-" +
        String(month).padStart(2, "0") + "-" +
        String(day).padStart(2, "0")
    );
}

/** Inserts DD/MM/YYYY separators while the user types digits. */
function formatDateInput(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 8);

    if (digits.length <= 2) {
        return digits;
    }

    if (digits.length <= 4) {
        return digits.slice(0, 2) + "/" + digits.slice(2);
    }

    return (
        digits.slice(0, 2) + "/" +
        digits.slice(2, 4) + "/" +
        digits.slice(4)
    );
}

function getApiErrorMessage(error: unknown): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            }
        ).response;

        const message =
            response?.data?.message ??
            response?.data?.error;

        if (typeof message === "string" && message.trim()) {
            return message;
        }
    }

    return "Something went wrong. Please check the details and try again.";
}

function createEmptySession(
    id: number,
    sessionDate: string
): SessionForm {
    return {
        id,
        sessionDate,
        timingPresetId: null,
        venueSpaceIds: [],
    };
}

function SectionHeading({
                            number,
                            title,
                            description,
                        }: {
    number: string;
    title: string;
    description: string;
}) {
    return (
        <div className="mb-5 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1E6D8] text-sm font-semibold text-[#7A1020]">
                {number}
            </div>

            <div>
                <h2 className="text-xl font-semibold text-[#4A0712]">
                    {title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#9A8274]">
                    {description}
                </p>
            </div>
        </div>
    );
}

function ManualBookingPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const { selectedVenueId } =
        useOutletContext<DashboardOutletContext>();

    const navigationState =
        location.state as CalendarNavigationState | null;

    const initialDate =
        navigationState?.sessionDate &&
        /^\d{4}-\d{2}-\d{2}$/.test(navigationState.sessionDate)
            ? navigationState.sessionDate
            : getTodayLocalDate();

    // Customer selection
    const [customerMode, setCustomerMode] =
        useState<CustomerMode>("EXISTING");

    const [searchMode, setSearchMode] =
        useState<CustomerSearchMode>("MOBILE");

    const [searchValue, setSearchValue] = useState("");
    const [customers, setCustomers] = useState<CustomerResponse[]>([]);
    const [selectedCustomer, setSelectedCustomer] =
        useState<CustomerResponse | null>(null);

    const [isSearchingCustomers, setIsSearchingCustomers] =
        useState(false);

    const [customerSearchError, setCustomerSearchError] =
        useState<string | null>(null);

    const [newCustomer, setNewCustomer] = useState({
        fullName: "",
        mobileNumber: "",
        email: "",
        address: "",
    });

    // Event details
    const [eventType, setEventType] = useState("");
    const [otherEventType, setOtherEventType] = useState("");
    const [eventName, setEventName] = useState("");
    const [eventDetails, setEventDetails] = useState("");
    const [expectedGuestCount, setExpectedGuestCount] = useState("");

    // Booking status
    const [status, setStatus] =
        useState<"CONFIRMED" | "ON_HOLD">("CONFIRMED");

    const [holdExpiresAt, setHoldExpiresAt] = useState("");

    // Venue spaces and timing presets
    const [venueSpaces, setVenueSpaces] =
        useState<VenueSpaceResponse[]>([]);

    const [timingPresets, setTimingPresets] =
        useState<TimingPresetResponse[]>([]);

    const [isLoadingVenueData, setIsLoadingVenueData] =
        useState(false);

    const [venueDataError, setVenueDataError] =
        useState<string | null>(null);

    const [sessions, setSessions] = useState<SessionForm[]>([
        createEmptySession(1, formatDateForDisplay(initialDate)),
    ]);

    const [nextSessionId, setNextSessionId] = useState(2);
    const datePickerRefs = useRef<Record<number, HTMLInputElement | null>>({});

    // Submission state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [successReference, setSuccessReference] =
        useState<string | null>(null);

    // Load active venue spaces and timing presets together.
    // Both are required to construct a valid booking session.
    useEffect(() => {
        if (selectedVenueId === null) {
            setVenueSpaces([]);
            setTimingPresets([]);
            return;
        }

        let isMounted = true;

        const loadVenueData = async () => {
            try {
                setIsLoadingVenueData(true);
                setVenueDataError(null);

                const [spaces, presets] = await Promise.all([
                    getActiveVenueSpaces(selectedVenueId),
                    getActiveTimingPresets(selectedVenueId),
                ]);

                if (isMounted) {
                    setVenueSpaces(spaces);
                    setTimingPresets(presets);
                }
            } catch (error) {
                console.error("Unable to load venue booking data:", error);

                if (isMounted) {
                    setVenueDataError(
                        getApiErrorMessage(error)
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoadingVenueData(false);
                }
            }
        };

        void loadVenueData();

        // Clear previous venue-space selections when switching venues.
        setSessions((previous) =>
            previous.map((session) => ({
                ...session,
                timingPresetId: null,
                venueSpaceIds: [],
            }))
        );

        return () => {
            isMounted = false;
        };
    }, [selectedVenueId]);

    const searchCustomers = async () => {
        const query = searchValue.trim();

        setCustomerSearchError(null);
        setCustomers([]);
        setSelectedCustomer(null);

        if (!query) {
            setCustomerSearchError("Enter a search value first.");
            return;
        }

        if (
            searchMode === "MOBILE" &&
            !/^[0-9]{10,15}$/.test(query)
        ) {
            setCustomerSearchError(
                "Enter a valid customer mobile number."
            );
            return;
        }

        try {
            setIsSearchingCustomers(true);

            const results =
                searchMode === "MOBILE"
                    ? await searchCustomersByMobileNumber(query)
                    : await searchCustomersByName(query);

            setCustomers(results);

            if (results.length === 0) {
                setCustomerSearchError(
                    "No matching customers found. You can add a new customer instead."
                );
            }
        } catch (error) {
            console.error("Customer search failed:", error);
            setCustomerSearchError(getApiErrorMessage(error));
        } finally {
            setIsSearchingCustomers(false);
        }
    };

    const updateSession = (
        sessionId: number,
        updates: Partial<SessionForm>
    ) => {
        setSessions((previous) =>
            previous.map((session) =>
                session.id === sessionId
                    ? { ...session, ...updates }
                    : session
            )
        );
    };

    const addSession = () => {
        setSessions((previous) => [
            ...previous,
            createEmptySession(nextSessionId, formatDateForDisplay(getTodayLocalDate())),
        ]);

        setNextSessionId((previous) => previous + 1);
    };

    const removeSession = (sessionId: number) => {
        setSessions((previous) =>
            previous.filter((session) => session.id !== sessionId)
        );
    };

    const toggleVenueSpace = (
        sessionId: number,
        spaceId: number
    ) => {
        setSessions((previous) =>
            previous.map((session) => {
                if (session.id !== sessionId) {
                    return session;
                }

                const isSelected =
                    session.venueSpaceIds.includes(spaceId);

                return {
                    ...session,
                    venueSpaceIds: isSelected
                        ? session.venueSpaceIds.filter(
                            (id) => id !== spaceId
                        )
                        : [...session.venueSpaceIds, spaceId],
                };
            })
        );
    };

    const validateForm = (): string | null => {
        if (selectedVenueId === null) {
            return "Select a venue before creating a booking.";
        }

        if (customerMode === "EXISTING" && !selectedCustomer) {
            return "Search for and select an existing customer.";
        }

        if (customerMode === "NEW") {
            if (!newCustomer.fullName.trim()) {
                return "Customer name is required.";
            }

            if (!/^[0-9]{10,15}$/.test(newCustomer.mobileNumber.trim())) {
                return "Enter a valid customer mobile number.";
            }

            if (
                newCustomer.email.trim() &&
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    newCustomer.email.trim()
                )
            ) {
                return "Enter a valid email address.";
            }
        }

        if (!eventType) {
            return "Select an event type.";
        }

        if (
            eventType === "OTHER" &&
            otherEventType.trim().length > 80
        ) {
            return "Custom event type cannot exceed 80 characters.";
        }

        if (
            eventName.trim().length > 150 ||
            eventDetails.trim().length > 1000
        ) {
            return "Event name or event details exceed the allowed length.";
        }

        const guestCount = Number(expectedGuestCount);

        if (
            !expectedGuestCount ||
            !Number.isInteger(guestCount) ||
            guestCount <= 0
        ) {
            return "Expected guest count must be a positive whole number.";
        }

        if (status === "ON_HOLD") {
            if (!holdExpiresAt) {
                return "Select an expiry date and time for this hold.";
            }

            if (holdExpiresAt <= getCurrentLocalDateTime()) {
                return "Hold expiry must be in the future.";
            }
        }

        if (sessions.length === 0) {
            return "A booking must contain at least one session.";
        }

        const today = getTodayLocalDate();

        for (let index = 0; index < sessions.length; index++) {
            const session = sessions[index];
            const sessionNumber = index + 1;

            const isoSessionDate = parseDisplayDate(session.sessionDate);

            if (!isoSessionDate) {
                return `Enter a valid session date in DD/MM/YYYY format for session ${sessionNumber}.`;
            }

            if (isoSessionDate < today) {
                return `Session ${sessionNumber} cannot be in the past.`;
            }

            if (session.timingPresetId === null) {
                return `Select a timing preset for session ${sessionNumber}.`;
            }

            if (
                !timingPresets.some(
                    (preset) =>
                        preset.id === session.timingPresetId &&
                        preset.active
                )
            ) {
                return `The selected timing preset for session ${sessionNumber} is unavailable.`;
            }

            if (session.venueSpaceIds.length === 0) {
                return `Select at least one venue space for session ${sessionNumber}.`;
            }

            if (
                new Set(session.venueSpaceIds).size !==
                session.venueSpaceIds.length
            ) {
                return `A venue space cannot be selected more than once in session ${sessionNumber}.`;
            }
        }

        return null;
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setSubmitError(null);

        const validationError = validateForm();

        if (validationError) {
            setSubmitError(validationError);
            return;
        }

        // Keep OTHER as the event category for consistent analytics.
        // The optional custom description is stored in eventDetails.
        const customEventDetails =
            eventType === "OTHER" && otherEventType.trim()
                ? `Other event type: ${otherEventType.trim()}`
                : "";

        const combinedEventDetails = [
            customEventDetails,
            eventDetails.trim(),
        ]
            .filter(Boolean)
            .join("\n\n");

        const request: BookingRequest = {
            venueId: selectedVenueId!,
            customerId:
                customerMode === "EXISTING"
                    ? selectedCustomer!.id
                    : undefined,
            newCustomer:
                customerMode === "NEW"
                    ? {
                        fullName: newCustomer.fullName.trim(),
                        mobileNumber: newCustomer.mobileNumber.trim(),
                        email: newCustomer.email.trim() || undefined,
                        address: newCustomer.address.trim() || undefined,
                    }
                    : undefined,
            eventType,
            eventName: eventName.trim() || undefined,
            eventDetails: combinedEventDetails || undefined,
            expectedGuestCount: Number(expectedGuestCount),
            status: status as BookingStatus,
            holdExpiresAt:
                status === "ON_HOLD"
                    ? holdExpiresAt
                    : undefined,
            sessions: sessions.map((session) => ({
                timingPresetId: session.timingPresetId!,
                sessionDate: parseDisplayDate(session.sessionDate)!,
                venueSpaceIds: session.venueSpaceIds,
            })),
        };

        try {
            setIsSubmitting(true);

            const createdBooking = await createBooking(request);

            setSuccessReference(createdBooking.bookingReference);
        } catch (error) {
            console.error("Unable to create booking:", error);
            setSubmitError(getApiErrorMessage(error));
        } finally {
            setIsSubmitting(false);
        }
    };

    // A successful submission gets its own confirmation state.
    if (successReference) {
        return (
            <div className="mx-auto max-w-2xl py-10">
                <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-8 text-center shadow-sm sm:p-10">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                        <CheckCircle2
                            size={32}
                            className="text-emerald-700"
                        />
                    </div>

                    <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B08B52]">
                        Booking Management
                    </p>

                    <h1
                        className="mt-2 text-4xl font-semibold text-[#4A0712]"
                        style={{
                            fontFamily:
                                "'Cormorant Garamond Variable', serif",
                        }}
                    >
                        Booking Created
                    </h1>

                    <p className="mt-3 text-sm text-[#806F64]">
                        The booking has been successfully created.
                    </p>

                    <div className="mt-7 rounded-xl border border-[#E8DCCF] bg-[#FAF6F0] px-5 py-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A8274]">
                            Booking Reference
                        </p>
                        <p className="mt-2 text-lg font-semibold tracking-wide text-[#7A1020]">
                            {successReference}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            navigate("/dashboard/bookings")
                        }
                        className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#7A1020] px-5 text-base font-semibold text-[#FAF6F0] transition hover:bg-[#4A0712] sm:w-auto"
                    >
                        View All Bookings
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">
            {/* Page heading */}
            <section>
                <button
                    type="button"
                    onClick={() => navigate("/dashboard/bookings")}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#806F64] transition hover:text-[#7A1020]"
                >
                    <ArrowLeft size={17} />
                    Back to all bookings
                </button>

                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B08B52]">
                    Booking Management
                </p>

                <h1
                    className="mt-1 text-4xl font-semibold text-[#4A0712] sm:text-5xl"
                    style={{
                        fontFamily:
                            "'Cormorant Garamond Variable', serif",
                    }}
                >
                    Create Manual Booking
                </h1>

                <p className="mt-2 text-base text-[#806F64]">
                    Add a booking directly for your venue without waiting
                    for a customer request.
                </p>
            </section>

            {selectedVenueId === null && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    No venue is currently selected. Select an active
                    venue before creating a booking.
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Customer section */}
                <section className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-5 shadow-sm sm:p-7">
                    <SectionHeading
                        number="01"
                        title="Customer Details"
                        description="Choose an existing customer or enter details for a new customer."
                    />

                    <div className="mb-5 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setCustomerMode("EXISTING");
                                setCustomerSearchError(null);
                            }}
                            className={`rounded-lg px-5 py-3 text-sm font-semibold transition ${
                                customerMode === "EXISTING"
                                    ? "bg-[#7A1020] text-[#FAF6F0]"
                                    : "border border-[#E8DCCF] bg-[#FAF6F0] text-[#806F64] hover:border-[#B08B52]"
                            }`}
                        >
                            Existing Customer
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setCustomerMode("NEW");
                                setSelectedCustomer(null);
                                setCustomerSearchError(null);
                            }}
                            className={`rounded-lg px-5 py-3 text-sm font-semibold transition ${
                                customerMode === "NEW"
                                    ? "bg-[#7A1020] text-[#FAF6F0]"
                                    : "border border-[#E8DCCF] bg-[#FAF6F0] text-[#806F64] hover:border-[#B08B52]"
                            }`}
                        >
                            New Customer
                        </button>
                    </div>

                    {customerMode === "EXISTING" ? (
                        <div className="space-y-4">
                            {selectedCustomer ? (
                                <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800">
                                            <UserRound size={19} />
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-[#4A0712]">
                                                {selectedCustomer.fullName}
                                            </p>
                                            <p className="mt-1 text-sm text-[#806F64]">
                                                {selectedCustomer.mobileNumber}
                                            </p>
                                            {selectedCustomer.email && (
                                                <p className="mt-1 text-sm text-[#806F64]">
                                                    {selectedCustomer.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedCustomer(null);
                                            setCustomers([]);
                                            setSearchValue("");
                                        }}
                                        className="text-sm font-semibold text-[#7A1020] hover:underline"
                                    >
                                        Change Customer
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSearchMode("MOBILE")
                                            }
                                            className={`rounded-md px-4 py-2.5 text-sm font-medium ${
                                                searchMode === "MOBILE"
                                                    ? "bg-[#F1E6D8] text-[#7A1020]"
                                                    : "text-[#806F64] hover:bg-[#FAF6F0]"
                                            }`}
                                        >
                                            Search by Mobile
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSearchMode("NAME")
                                            }
                                            className={`rounded-md px-4 py-2.5 text-sm font-medium ${
                                                searchMode === "NAME"
                                                    ? "bg-[#F1E6D8] text-[#7A1020]"
                                                    : "text-[#806F64] hover:bg-[#FAF6F0]"
                                            }`}
                                        >
                                            Search by Name
                                        </button>
                                    </div>

                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="relative flex-1">
                                            <Search
                                                size={17}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8274]"
                                            />
                                            <input
                                                value={searchValue}
                                                onChange={(event) =>
                                                    setSearchValue(
                                                        event.target.value
                                                    )
                                                }
                                                onKeyDown={(event) => {
                                                    if (event.key === "Enter") {
                                                        event.preventDefault();
                                                        void searchCustomers();
                                                    }
                                                }}
                                                placeholder={
                                                    searchMode === "MOBILE"
                                                        ? "Enter customer mobile number"
                                                        : "Enter customer name"
                                                }
                                                className={`${INPUT_CLASS} pl-10`}
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                void searchCustomers()
                                            }
                                            disabled={isSearchingCustomers}
                                            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#7A1020] px-6 text-sm font-semibold text-[#FAF6F0] transition hover:bg-[#4A0712] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isSearchingCustomers ? (
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Search size={17} />
                                            )}
                                            Search
                                        </button>
                                    </div>

                                    {customerSearchError && (
                                        <p className="text-sm text-[#9B3B35]">
                                            {customerSearchError}
                                        </p>
                                    )}

                                    {customers.length > 0 && (
                                        <div className="divide-y divide-[#E8DCCF] overflow-hidden rounded-xl border border-[#E8DCCF]">
                                            {customers.map((customer) => (
                                                <button
                                                    key={customer.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedCustomer(
                                                            customer
                                                        );
                                                        setCustomerSearchError(
                                                            null
                                                        );
                                                    }}
                                                    className="flex w-full items-center justify-between gap-3 bg-[#FFFDF9] px-4 py-3 text-left transition hover:bg-[#FAF6F0]"
                                                >
                                                    <div>
                                                        <p className="text-sm font-medium text-[#4A0712]">
                                                            {customer.fullName}
                                                        </p>
                                                        <p className="mt-1 text-sm text-[#9A8274]">
                                                            {customer.mobileNumber}
                                                        </p>
                                                    </div>

                                                    <span className="text-sm font-semibold text-[#7A1020]">
                                                        Select
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className={LABEL_CLASS}>
                                    Full Name *
                                </label>
                                <input
                                    required
                                    maxLength={150}
                                    value={newCustomer.fullName}
                                    onChange={(event) =>
                                        setNewCustomer((previous) => ({
                                            ...previous,
                                            fullName: event.target.value,
                                        }))
                                    }
                                    placeholder="Customer full name"
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className={LABEL_CLASS}>
                                    Mobile Number *
                                </label>
                                <input
                                    required
                                    inputMode="numeric"
                                    maxLength={15}
                                    value={newCustomer.mobileNumber}
                                    onChange={(event) =>
                                        setNewCustomer((previous) => ({
                                            ...previous,
                                            mobileNumber:
                                                event.target.value.replace(
                                                    /\D/g,
                                                    ""
                                                ),
                                        }))
                                    }
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className={LABEL_CLASS}>
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    maxLength={150}
                                    value={newCustomer.email}
                                    onChange={(event) =>
                                        setNewCustomer((previous) => ({
                                            ...previous,
                                            email: event.target.value,
                                        }))
                                    }
                                    placeholder="Optional"
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className={LABEL_CLASS}>
                                    Address
                                </label>
                                <input
                                    maxLength={500}
                                    value={newCustomer.address}
                                    onChange={(event) =>
                                        setNewCustomer((previous) => ({
                                            ...previous,
                                            address: event.target.value,
                                        }))
                                    }
                                    placeholder="Optional"
                                    className={INPUT_CLASS}
                                />
                            </div>
                        </div>
                    )}
                </section>

                {/* Event details section */}
                <section className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-5 shadow-sm sm:p-7">
                    <SectionHeading
                        number="02"
                        title="Event Details"
                        description="Provide the event category and expected guest count."
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={LABEL_CLASS}>
                                Event Type *
                            </label>
                            <select
                                required
                                value={eventType}
                                onChange={(event) =>
                                    setEventType(event.target.value)
                                }
                                className={INPUT_CLASS}
                            >
                                <option value="" disabled>
                                    Select event type
                                </option>
                                {EVENT_TYPES.map((type) => (
                                    <option
                                        key={type.value}
                                        value={type.value}
                                    >
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {eventType === "OTHER" && (
                            <div>
                                <label className={LABEL_CLASS}>
                                    Specify Event Type
                                </label>
                                <input
                                    maxLength={80}
                                    value={otherEventType}
                                    onChange={(event) =>
                                        setOtherEventType(event.target.value)
                                    }
                                    placeholder="Optional custom event type"
                                    className={INPUT_CLASS}
                                />
                            </div>
                        )}

                        <div>
                            <label className={LABEL_CLASS}>
                                Event Name
                            </label>
                            <input
                                maxLength={150}
                                value={eventName}
                                onChange={(event) =>
                                    setEventName(event.target.value)
                                }
                                placeholder="Optional event name"
                                className={INPUT_CLASS}
                            />
                        </div>

                        <div>
                            <label className={LABEL_CLASS}>
                                Expected Guest Count *
                            </label>
                            <div className="relative">
                                <Users
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8274]"
                                />
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={expectedGuestCount}
                                    onChange={(event) =>
                                        setExpectedGuestCount(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Number of guests"
                                    className={`${INPUT_CLASS} pl-10`}
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className={LABEL_CLASS}>
                                Event Details
                            </label>
                            <textarea
                                maxLength={1000}
                                value={eventDetails}
                                onChange={(event) =>
                                    setEventDetails(event.target.value)
                                }
                                placeholder="Additional requirements or notes (optional)"
                                className={TEXTAREA_CLASS}
                            />
                            <p className="mt-1 text-right text-xs text-[#B9A99A]">
                                {eventDetails.length}/1000
                            </p>
                        </div>
                    </div>
                </section>

                {/* Booking status section */}
                <section className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-5 shadow-sm sm:p-7">
                    <SectionHeading
                        number="03"
                        title="Booking Status"
                        description="Choose whether this booking is confirmed or temporarily on hold."
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <button
                            type="button"
                            onClick={() => setStatus("CONFIRMED")}
                            className={`rounded-xl border p-4 text-left transition ${
                                status === "CONFIRMED"
                                    ? "border-emerald-300 bg-emerald-50/60 ring-1 ring-emerald-200"
                                    : "border-[#E8DCCF] bg-[#FFFDF9] hover:bg-[#FAF6F0]"
                            }`}
                        >
                            <p className="text-base font-semibold text-[#4A0712]">
                                Confirmed
                            </p>
                            <p className="mt-1 text-sm text-[#806F64]">
                                The booking is confirmed and the selected
                                spaces will be reserved.
                            </p>
                        </button>

                        <button
                            type="button"
                            onClick={() => setStatus("ON_HOLD")}
                            className={`rounded-xl border p-4 text-left transition ${
                                status === "ON_HOLD"
                                    ? "border-amber-300 bg-amber-50/60 ring-1 ring-amber-200"
                                    : "border-[#E8DCCF] bg-[#FFFDF9] hover:bg-[#FAF6F0]"
                            }`}
                        >
                            <p className="text-base font-semibold text-[#4A0712]">
                                On Hold
                            </p>
                            <p className="mt-1 text-sm text-[#806F64]">
                                Temporarily reserve the spaces until the
                                specified expiry time.
                            </p>
                        </button>
                    </div>

                    {status === "ON_HOLD" && (
                        <div className="mt-5 max-w-md">
                            <label className={LABEL_CLASS}>
                                Hold Expiry Date and Time *
                            </label>
                            <input
                                required
                                type="datetime-local"
                                min={getCurrentLocalDateTime()}
                                value={holdExpiresAt}
                                onChange={(event) =>
                                    setHoldExpiresAt(event.target.value)
                                }
                                className={INPUT_CLASS}
                            />
                            <p className="mt-2 text-xs text-[#9A8274]">
                                The hold must expire in the future.
                            </p>
                        </div>
                    )}
                </section>

                {/* Sessions section */}
                <section className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-5 shadow-sm sm:p-7">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="flex-1">
                            <SectionHeading
                                number="04"
                                title="Booking Sessions"
                                description="Choose the session date, timing preset and required venue spaces."
                            />
                        </div>

                        <button
                            type="button"
                            onClick={addSession}
                            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#D9C4A5] bg-[#FAF6F0] px-5 text-sm font-semibold text-[#7A1020] transition hover:bg-[#F1E6D8]"
                        >
                            <Plus size={17} />
                            Add Session
                        </button>
                    </div>

                    {venueDataError && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {venueDataError}
                        </div>
                    )}

                    {isLoadingVenueData && (
                        <div className="flex items-center gap-2 rounded-lg bg-[#FAF6F0] px-4 py-3 text-sm text-[#806F64]">
                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                            Loading venue spaces and timing presets...
                        </div>
                    )}

                    {!isLoadingVenueData &&
                        !venueDataError &&
                        (venueSpaces.length === 0 ||
                            timingPresets.length === 0) && (
                            <div className="rounded-lg border border-dashed border-[#D9C4A5] bg-[#FAF6F0] px-4 py-5 text-center">
                                <Building2
                                    size={22}
                                    className="mx-auto text-[#B08B52]"
                                />
                                <p className="mt-2 text-sm font-semibold text-[#7A1020]">
                                    Venue configuration incomplete
                                </p>
                                <p className="mt-1 text-xs text-[#9A8274]">
                                    Active venue spaces and timing presets
                                    are required before creating a booking.
                                </p>
                            </div>
                        )}

                    <div className="mt-6 space-y-6">
                        {sessions.map((session, index) => (
                            <div
                                key={session.id}
                                className="rounded-xl border border-[#E8DCCF] bg-[#FAF6F0]/60 p-5 sm:p-6"
                            >
                                <div className="mb-5 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <CalendarDays
                                            size={19}
                                            className="text-[#B08B52]"
                                        />
                                        <h3 className="text-base font-semibold text-[#4A0712]">
                                            Session {index + 1}
                                        </h3>
                                    </div>

                                    {sessions.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeSession(session.id)
                                            }
                                            className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 transition hover:text-red-900"
                                        >
                                            <Trash2 size={16} />
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className={LABEL_CLASS}>
                                            Session Date *
                                        </label>
                                        <div className="relative">
                                            <input
                                                required
                                                type="text"
                                                inputMode="numeric"
                                                placeholder="DD/MM/YYYY"
                                                maxLength={10}
                                                value={session.sessionDate}
                                                onChange={(event) =>
                                                    updateSession(
                                                        session.id,
                                                        {
                                                            sessionDate: formatDateInput(
                                                                event.target.value
                                                            ),
                                                        }
                                                    )
                                                }
                                                className={INPUT_CLASS + " pr-12"}
                                            />
                                            <input
                                                ref={(element) => {
                                                    datePickerRefs.current[session.id] = element;
                                                }}
                                                type="date"
                                                aria-label="Choose session date"
                                                min={getTodayLocalDate()}
                                                value={
                                                    parseDisplayDate(session.sessionDate) ?? ""
                                                }
                                                onChange={(event) =>
                                                    updateSession(
                                                        session.id,
                                                        {
                                                            sessionDate: formatDateForDisplay(
                                                                event.target.value
                                                            ),
                                                        }
                                                    )
                                                }
                                                tabIndex={-1}
                                                className="pointer-events-none absolute h-px w-px opacity-0"
                                            />
                                            <button
                                                type="button"
                                                aria-label="Open calendar"
                                                onClick={() => {
                                                    const picker = datePickerRefs.current[session.id];
                                                    if (picker) {
                                                        if (typeof picker.showPicker === "function") {
                                                            picker.showPicker();
                                                        } else {
                                                            picker.click();
                                                        }
                                                    }
                                                }}
                                                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-[#806F64] transition hover:text-[#7A1020]"
                                            >
                                                <CalendarDays size={18} />
                                            </button>
                                        </div>
                                        <p className="mt-1 text-xs text-[#9A8274]">
                                            Enter the date as DD/MM/YYYY or use the calendar.
                                        </p>
                                    </div>

                                    <div>
                                        <label className={LABEL_CLASS}>
                                            Timing Preset *
                                        </label>
                                        <select
                                            required
                                            value={
                                                session.timingPresetId ?? ""
                                            }
                                            onChange={(event) =>
                                                updateSession(
                                                    session.id,
                                                    {
                                                        timingPresetId:
                                                            event.target.value
                                                                ? Number(
                                                                    event.target.value
                                                                )
                                                                : null,
                                                    }
                                                )
                                            }
                                            disabled={
                                                isLoadingVenueData ||
                                                timingPresets.length === 0
                                            }
                                            className={INPUT_CLASS}
                                        >
                                            <option value="" disabled>
                                                Select a timing preset
                                            </option>
                                            {timingPresets.map((preset) => (
                                                <option
                                                    key={preset.id}
                                                    value={preset.id}
                                                >
                                                    {preset.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <div className="mb-4 flex items-center justify-between gap-3">
                                        <label className="text-sm font-medium text-[#806F64]">
                                            Allocate Venue Spaces *
                                        </label>

                                        <span className="text-xs text-[#9A8274]">
                                            {session.venueSpaceIds.length}{" "}
                                            selected
                                        </span>
                                    </div>

                                    {venueSpaces.length > 0 ? (
                                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                            {venueSpaces.map((space) => {
                                                const isSelected =
                                                    session.venueSpaceIds.includes(
                                                        space.id
                                                    );

                                                return (
                                                    <label
                                                        key={space.id}
                                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                                                            isSelected
                                                                ? "border-[#B08B52] bg-[#F1E6D8]"
                                                                : "border-[#E8DCCF] bg-[#FFFDF9] hover:border-[#D9C4A5]"
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() =>
                                                                toggleVenueSpace(
                                                                    session.id,
                                                                    space.id
                                                                )
                                                            }
                                                            className="mt-0.5 h-4 w-4 accent-[#7A1020]"
                                                        />

                                                        <span className="min-w-0">
                                                            <span className="block text-sm font-semibold text-[#4A0712]">
                                                                {space.name}
                                                            </span>

                                                            {space.description && (
                                                                <span className="mt-1 block text-xs leading-relaxed text-[#9A8274]">
                                                                    {space.description}
                                                                </span>
                                                            )}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="rounded-lg border border-dashed border-[#E8DCCF] bg-[#FFFDF9] px-3 py-4 text-center text-sm text-[#9A8274]">
                                            Venue spaces will appear here
                                            once available.
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Submission */}
                <section className="space-y-4">
                    {submitError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {submitError}
                        </div>
                    )}

                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() =>
                                navigate("/dashboard/bookings")
                            }
                            disabled={isSubmitting}
                            className="h-12 rounded-lg border border-[#D9C4A5] bg-[#FFFDF9] px-7 text-base font-semibold text-[#806F64] transition hover:bg-[#FAF6F0] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                isLoadingVenueData ||
                                selectedVenueId === null ||
                                venueSpaces.length === 0 ||
                                timingPresets.length === 0
                            }
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#7A1020] px-8 text-base font-semibold text-[#FAF6F0] shadow-sm transition hover:bg-[#4A0712] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                    Creating Booking...
                                </>
                            ) : (
                                "Create Booking"
                            )}
                        </button>
                    </div>

                    <p className="text-right text-xs text-[#9A8274]">
                        Fields marked with * are required.
                    </p>
                </section>
            </form>
        </div>
    );
}

export default ManualBookingPage;
