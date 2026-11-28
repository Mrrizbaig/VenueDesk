
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import {
    CalendarDays,
    CalendarCheck,
    CheckCircle2,
    Clock3,
    Plus,
    ArrowUpRight,
    Building2,
    RefreshCw,
    Check,
    Users,
    MapPin,
} from "lucide-react";

import {
    getBookingDashboard,
    type BookingDashboardResponse,
    type BookingResponse,
    type BookingStatus,
} from "../api/dashboardApi";

import type { VenueResponse } from "../api/venueApi";

// ============================================================
// OUTLET CONTEXT
// ============================================================

interface DashboardOutletContext {
    selectedVenueId: number | null;
    selectedVenue: VenueResponse | null;
    venues: VenueResponse[];
    setSelectedVenueId: (id: number) => void;
    isLoadingVenues: boolean;
    venueError: string | null;
}

interface StoredAuth {
    fullName?: string;
}

// ============================================================
// DATE AND TIME HELPERS
// ============================================================

/*
 * Format an ISO date-time into a readable Indian time.
 */
function formatTime(dateTime: string): string {
    return new Date(dateTime).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

/*
 * Format a date-time with both date and time.
 */
function formatDateTime(dateTime: string): string {
    return new Date(dateTime).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

/*
 * Format a date without displaying the time.
 */
function formatDate(dateTime: string): string {
    return new Date(dateTime).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

/*
 * Find the next active future session for a booking.
 *
 * A booking can contain multiple sessions. The dashboard
 * should display its nearest upcoming active session rather
 * than arbitrarily displaying the first session in the array.
 */
function getNextActiveSession(booking: BookingResponse) {
    const now = Date.now();

    return booking.sessions
        .filter(
            (session) =>
                session.status === "ACTIVE" &&
                new Date(session.startAt).getTime() >= now
        )
        .sort(
            (a, b) =>
                new Date(a.startAt).getTime() -
                new Date(b.startAt).getTime()
        )[0];
}

// ============================================================
// STATUS STYLING
// ============================================================

function getStatusStyles(status: BookingStatus): string {
    switch (status) {
        case "CONFIRMED":
            return "bg-green-50 text-green-700 border-green-200";

        case "ON_HOLD":
            return "bg-amber-50 text-amber-700 border-amber-200";

        case "CANCELLED":
            return "bg-red-50 text-red-700 border-red-200";

        case "EXPIRED":
            return "bg-gray-100 text-gray-600 border-gray-200";

        case "COMPLETED":
            return "bg-blue-50 text-blue-700 border-blue-200";

        default:
            return "bg-gray-100 text-gray-600 border-gray-200";
    }
}

// ============================================================
// BOOKING CARD
// ============================================================

interface BookingCardProps {
    booking: BookingResponse;
    showHoldExpiry?: boolean;
}

/*
 * Reusable booking card for upcoming and on-hold bookings.
 *
 * The same card structure keeps the dashboard visually
 * consistent while displaying different booking statuses.
 */
function BookingCard({
                         booking,
                         showHoldExpiry = false,
                     }: BookingCardProps) {

    const nextSession = getNextActiveSession(booking);

    return (
        <article className="rounded-xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 transition-colors hover:bg-[#FAF6F0]">

            {/* Booking identity and status */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">

                <div className="min-w-0">
                    <p className="font-semibold text-[#4A0712]">
                        {booking.eventType}
                    </p>

                    <p className="mt-1 text-sm text-[#6B554A]">
                        {booking.customerName}
                    </p>

                    <p className="mt-1 text-xs text-[#A79589]">
                        {booking.bookingReference}
                    </p>
                </div>

                <span
                    className={`w-fit shrink-0 rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyles(booking.status)}`}
                >
                    {booking.status.replace("_", " ")}
                </span>
            </div>

            {/* Customer and guest information */}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#8C786C]">

                <div className="flex items-center gap-2">
                    <Users size={14} className="text-[#B08B52]" />
                    <span>
                        {booking.expectedGuestCount} guests
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#B08B52]" />

                    <span>
                        {booking.sessions.length}{" "}
                        {booking.sessions.length === 1 ? "session" : "sessions"}
                    </span>
                </div>
            </div>

            {/* Nearest upcoming session */}
            {nextSession && (
                <div className="mt-4 rounded-lg bg-[#F8F0E7] px-3 py-3">

                    <div className="flex items-center gap-2 text-xs font-semibold text-[#7A1020]">
                        <CalendarDays size={14} />
                        <span>Next session</span>
                    </div>

                    <p className="mt-2 text-sm font-medium text-[#4A0712]">
                        {formatDate(nextSession.startAt)}
                    </p>

                    <p className="mt-1 text-xs text-[#8C786C]">
                        {formatTime(nextSession.startAt)}
                        {" – "}
                        {formatTime(nextSession.endAt)}
                    </p>

                    {nextSession.allocations.length > 0 && (
                        <p className="mt-2 text-xs text-[#8C786C]">
                            Spaces:{" "}
                            {nextSession.allocations
                                .map((allocation) => allocation.venueSpaceName)
                                .join(", ")}
                        </p>
                    )}
                </div>
            )}

            {/* Hold expiry information */}
            {showHoldExpiry && booking.holdExpiresAt && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <Clock3 size={14} />

                    <span>
                        Hold expires: {formatDateTime(booking.holdExpiresAt)}
                    </span>
                </div>
            )}

            {/* Request creation timestamp */}
            <p className="mt-3 text-[10px] text-[#A79589]">
                Requested on {formatDateTime(booking.createdAt)}
            </p>
        </article>
    );
}

// ============================================================
// DASHBOARD PAGE
// ============================================================

function DashboardPage() {

    const navigate = useNavigate();

    const {
        selectedVenueId,
        selectedVenue,
        venues,
        setSelectedVenueId,
        isLoadingVenues,
    } = useOutletContext<DashboardOutletContext>();

    const [dashboardData, setDashboardData] =
        useState<BookingDashboardResponse | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    // ========================================================
    // OWNER INFORMATION
    // ========================================================

    let ownerName = "Owner";

    try {
        const storedAuth = localStorage.getItem("auth");

        if (storedAuth) {
            const auth = JSON.parse(storedAuth) as StoredAuth;
            ownerName = auth.fullName || "Owner";
        }
    } catch {
        ownerName = "Owner";
    }

    // ========================================================
    // LOAD DASHBOARD DATA
    // ========================================================

    /*
     * Reload dashboard information whenever:
     * - The selected venue changes.
     * - The owner retries after a failed request.
     *
     * The cleanup prevents an outdated request from updating
     * the component after the venue selection changes.
     */
    useEffect(() => {

        if (selectedVenueId === null) {
            setDashboardData(null);
            setIsLoading(false);
            setError(null);
            return;
        }

        let isMounted = true;

        const loadDashboard = async () => {

            try {
                setIsLoading(true);
                setError(null);
                setDashboardData(null);

                const response =
                    await getBookingDashboard(selectedVenueId);

                if (isMounted) {
                    setDashboardData(response);
                }

            } catch (err) {

                console.error("Dashboard loading failed:", err);

                if (isMounted) {
                    setError(
                        "Unable to load dashboard information. Please try again."
                    );
                }

            } finally {

                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadDashboard();

        return () => {
            isMounted = false;
        };

    }, [selectedVenueId, retryCount]);

    // ========================================================
    // GREETING AND DATE
    // ========================================================

    const today = new Date();

    const formattedDate = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const hour = today.getHours();

    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 17
                ? "Good afternoon"
                : "Good evening";

    // ========================================================
    // DASHBOARD SUMMARY
    // ========================================================

    /*
     * These metrics come directly from the new dashboard API.
     *
     * We do not display total bookings or confirmed bookings
     * because the new backend response does not provide them.
     */
    const summaryCards = [
        {
            title: "Upcoming Confirmed",
            value: dashboardData?.upcomingConfirmedBookings.length ?? 0,
            description: "Bookings with upcoming sessions",
            icon: CalendarCheck,
        },
        {
            title: "Bookings on Hold",
            value: dashboardData?.onHoldBookings.length ?? 0,
            description: "Awaiting confirmation",
            icon: Clock3,
        },
        {
            title: "Completed This Month",
            value: dashboardData?.completedThisMonthCount ?? 0,
            description: "Bookings completed this month",
            icon: CheckCircle2,
        },
    ];

    // ========================================================
    // NO VENUE SELECTED
    // ========================================================

    if (selectedVenueId === null && !isLoadingVenues) {

        return (
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] px-6 text-center">

                <Building2 size={38} className="text-[#B08B52]" />

                <h2
                    className="mt-4 text-2xl text-[#4A0712]"
                    style={{
                        fontFamily: "'Cormorant Garamond Variable', serif",
                    }}
                >
                    No venue selected
                </h2>

                <p className="mt-2 max-w-sm text-sm text-[#8C786C]">
                    Select one of your venues to view its booking overview
                    and activity.
                </p>

            </div>
        );
    }

    // ========================================================
    // MAIN DASHBOARD
    // ========================================================

    return (

        <div className="space-y-8">

            {/* Greeting and date */}
            <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

                <div>

                    <p className="mb-2 hidden text-xs font-semibold uppercase tracking-[0.2em] text-[#B08B52] sm:block">
                        Overview
                    </p>

                    <h1
                        className="text-3xl font-medium leading-tight text-[#4A0712] sm:text-4xl"
                        style={{
                            fontFamily: "'Cormorant Garamond Variable', serif",
                        }}
                    >
                        {greeting}, {ownerName.split(" ")[0]}
                    </h1>

                    <p className="mt-1 text-sm text-[#8C786C]">
                        Here's what's happening at your venue today.
                    </p>

                    <p className="mt-2 hidden text-xs font-medium text-[#B08B52] sm:block">
                        {selectedVenue?.name}
                        {selectedVenue && !selectedVenue.active && " · Inactive"}
                    </p>

                </div>

                <div className="hidden items-center gap-2 text-sm text-[#8C786C] sm:flex">
                    <CalendarDays size={16} className="text-[#B08B52]" />
                    <span>{formattedDate}</span>
                </div>

            </section>

            {/* Mobile venue selector */}
            <section className="md:hidden">

                <div className="mb-3 flex items-center justify-between">

                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A8274]">
                        Your Venues
                    </p>

                    {isLoadingVenues && (
                        <span className="text-xs text-[#9A8274]">
                            Loading...
                        </span>
                    )}

                </div>

                {venues.length > 0 ? (

                    <div className="grid grid-cols-2 gap-3">

                        {venues.map((venue) => {

                            const isSelected = selectedVenueId === venue.id;

                            return (

                                <button
                                    key={venue.id}
                                    type="button"
                                    onClick={() => setSelectedVenueId(venue.id)}
                                    aria-pressed={isSelected}
                                    className={[
                                        "relative flex min-h-[76px] flex-col items-start justify-center rounded-2xl border px-4 py-3 text-left transition-all duration-200",
                                        isSelected
                                            ? "border-[#7A1020] bg-[#7A1020] text-[#FFFDF9] shadow-md"
                                            : "border-[#DCCBB8] bg-[#FFFDF9] text-[#4A0712] hover:border-[#B08B52]",
                                    ].join(" ")}
                                >

                                    <span className="flex w-full items-center justify-between gap-1">

                                        <span className="text-sm font-semibold leading-tight">
                                            {venue.name}
                                        </span>

                                        {isSelected && (
                                            <Check
                                                size={16}
                                                className="shrink-0 text-[#E9D5B4]"
                                            />
                                        )}

                                    </span>

                                    <span
                                        className={[
                                            "mt-1 text-[10px]",
                                            isSelected
                                                ? "text-[#E9D5B4]"
                                                : "text-[#9A8274]",
                                        ].join(" ")}
                                    >
                                        {venue.active ? "Active venue" : "Inactive venue"}
                                    </span>

                                </button>
                            );
                        })}

                    </div>

                ) : !isLoadingVenues ? (

                    <div className="rounded-xl border border-dashed border-[#DCCBB8] bg-[#FFFDF9] p-4 text-center text-sm text-[#8C786C]">
                        No venues available.
                    </div>

                ) : (

                    <div className="grid grid-cols-2 gap-3">

                        {[1, 2].map((item) => (
                            <div
                                key={item}
                                className="h-[76px] animate-pulse rounded-2xl bg-[#EFE4D5]"
                            />
                        ))}

                    </div>
                )}

            </section>

            {/* Booking overview */}
            <section>

                <div className="mb-4 flex items-center justify-between">

                    <h2
                        className="text-xl font-medium text-[#4A0712]"
                        style={{
                            fontFamily: "'Cormorant Garamond Variable', serif",
                        }}
                    >
                        Booking Overview
                    </h2>

                    {isLoading && (
                        <span className="text-xs text-[#9A8274]">
                            Updating...
                        </span>
                    )}

                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">

                    {summaryCards.map((card) => {

                        const Icon = card.icon;

                        return (

                            <div
                                key={card.title}
                                className="group rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:p-5"
                            >

                                <div className="flex items-start justify-between">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020] sm:h-11 sm:w-11">
                                        <Icon size={19} strokeWidth={1.7} />
                                    </div>

                                    <ArrowUpRight
                                        size={15}
                                        className="text-[#C8B6A7]"
                                    />

                                </div>

                                <p className="mt-4 text-xs font-medium leading-tight text-[#8C786C] sm:mt-5 sm:text-sm">
                                    {card.title}
                                </p>

                                <p className="mt-1 text-2xl font-semibold tracking-tight text-[#4A0712] sm:text-3xl">

                                    {isLoading ? (

                                        <span className="inline-block h-8 w-12 animate-pulse rounded bg-[#EFE4D5]" />

                                    ) : error ? (

                                        "—"

                                    ) : (

                                        card.value

                                    )}

                                </p>

                                <p className="mt-1.5 hidden text-xs text-[#A79589] sm:block">
                                    {card.description}
                                </p>

                            </div>
                        );
                    })}

                </div>

            </section>

            {/* Quick actions */}
            <section>

                <h2
                    className="mb-4 text-xl font-medium text-[#4A0712]"
                    style={{
                        fontFamily: "'Cormorant Garamond Variable', serif",
                    }}
                >
                    Quick Actions
                </h2>

                <div className="flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-4">

                    <button
                        type="button"
                        onClick={() => navigate("/dashboard/bookings/new")}
                        className="group flex min-h-[64px] items-center justify-between rounded-2xl bg-[#7A1020] px-5 py-4 text-left transition-colors hover:bg-[#4A0712]"
                    >

                        <div className="flex items-center gap-3 sm:gap-4">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#E9D5B4] sm:h-12 sm:w-12">
                                <Plus size={22} />
                            </div>

                            <div>

                                <p className="font-semibold text-[#FFFDF9]">
                                    Create a Booking
                                </p>

                                <p className="mt-1 text-xs text-[#E8CFCB]">
                                    Register a new venue booking
                                </p>

                            </div>

                        </div>

                        <ArrowUpRight
                            size={19}
                            className="text-[#E9D5B4] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                        />

                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/dashboard/calendar")}
                        className="group flex min-h-[64px] items-center justify-between rounded-2xl border border-[#DCCBB8] bg-[#FFFDF9] px-5 py-4 text-left transition-colors hover:border-[#B08B52] hover:bg-[#F8F0E7]"
                    >

                        <div className="flex items-center gap-3 sm:gap-4">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020] sm:h-12 sm:w-12">
                                <CalendarDays size={21} />
                            </div>

                            <div>

                                <p className="font-semibold text-[#4A0712]">
                                    Check Availability
                                </p>

                                <p className="mt-1 text-xs text-[#8C786C]">
                                    Check venue availability
                                </p>

                            </div>

                        </div>

                        <ArrowUpRight
                            size={19}
                            className="text-[#B08B52] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                        />

                    </button>

                </div>

            </section>

            {/* Dashboard loading error */}
            {error && (

                <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">

                    <p className="text-sm text-red-700">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => setRetryCount((count) => count + 1)}
                        className="flex items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>

                </div>
            )}

            {/* Loading state for booking sections */}
            {isLoading && (

                <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                    {[1, 2].map((section) => (

                        <div
                            key={section}
                            className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-5"
                        >

                            <div className="mb-5 h-6 w-48 animate-pulse rounded bg-[#EFE4D5]" />

                            <div className="space-y-3">

                                {[1, 2].map((item) => (
                                    <div
                                        key={item}
                                        className="h-32 animate-pulse rounded-xl bg-[#F3EAE1]"
                                    />
                                ))}

                            </div>

                        </div>
                    ))}

                </section>
            )}

            {/* Booking sections */}
            {!isLoading && !error && dashboardData && (

                <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                    {/* Upcoming confirmed bookings */}
                    <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 sm:p-6">

                        <div className="mb-5 flex items-center justify-between">

                            <div>

                                <h2
                                    className="text-xl font-medium text-[#4A0712]"
                                    style={{
                                        fontFamily: "'Cormorant Garamond Variable', serif",
                                    }}
                                >
                                    Upcoming Confirmed
                                </h2>

                                <p className="mt-1 text-xs text-[#9A8274]">
                                    Your next confirmed bookings
                                </p>

                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020]">
                                <CalendarCheck size={20} />
                            </div>

                        </div>

                        {dashboardData.upcomingConfirmedBookings.length === 0 ? (

                            <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] px-4 text-center">

                                <CalendarCheck
                                    size={30}
                                    strokeWidth={1.3}
                                    className="text-[#C8B6A7]"
                                />

                                <p className="mt-3 text-sm font-medium text-[#6B554A]">
                                    No upcoming confirmed bookings
                                </p>

                                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#A79589]">
                                    Future confirmed bookings will appear here.
                                </p>

                            </div>

                        ) : (

                            <div className="max-h-[650px] space-y-3 overflow-y-auto pr-1">

                                {dashboardData.upcomingConfirmedBookings.map((booking) => (

                                    <BookingCard
                                        key={booking.id}
                                        booking={booking}
                                    />

                                ))}

                            </div>
                        )}

                    </div>

                    {/* On-hold bookings */}
                    <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 sm:p-6">

                        <div className="mb-5 flex items-center justify-between">

                            <div>

                                <h2
                                    className="text-xl font-medium text-[#4A0712]"
                                    style={{
                                        fontFamily: "'Cormorant Garamond Variable', serif",
                                    }}
                                >
                                    Bookings on Hold
                                </h2>

                                <p className="mt-1 text-xs text-[#9A8274]">
                                    Requests ordered by creation time
                                </p>

                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020]">
                                <Clock3 size={20} />
                            </div>

                        </div>

                        {dashboardData.onHoldBookings.length === 0 ? (

                            <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] px-4 text-center">

                                <CheckCircle2
                                    size={30}
                                    strokeWidth={1.3}
                                    className="text-[#C8B6A7]"
                                />

                                <p className="mt-3 text-sm font-medium text-[#6B554A]">
                                    No bookings on hold
                                </p>

                                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#A79589]">
                                    Bookings awaiting confirmation will appear here.
                                </p>

                            </div>

                        ) : (

                            <div className="max-h-[650px] space-y-3 overflow-y-auto pr-1">

                                {dashboardData.onHoldBookings.map((booking) => (

                                    <BookingCard
                                        key={booking.id}
                                        booking={booking}
                                        showHoldExpiry
                                    />

                                ))}

                            </div>
                        )}

                    </div>

                </section>
            )}

        </div>
    );
}

export default DashboardPage;
