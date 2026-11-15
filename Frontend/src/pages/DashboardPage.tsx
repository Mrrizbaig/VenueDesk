
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
    CalendarDays,
    CalendarCheck,
    CheckCircle2,
    Clock3,
    ClipboardList,
    Plus,
    ArrowUpRight,
    Building2,
    CalendarClock,
    Activity,
    RefreshCw,
    Check,
} from "lucide-react";

import {
    getDashboardOverview,
    type DashboardResponse,
    type BookingStatus,
} from "../api/dashboardApi";

import type { VenueResponse } from "../api/venueApi";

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

function formatTime(dateTime: string): string {
    return new Date(dateTime).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

function formatActivityDate(dateTime: string): string {
    return new Date(dateTime).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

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
        useState<DashboardResponse | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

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

    // Fetch dashboard information whenever the venue changes.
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
                    await getDashboardOverview(selectedVenueId);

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

    const summaryCards = [
        {
            title: "Total Bookings",
            value: dashboardData?.totalBookings ?? 0,
            description: "All recorded bookings",
            icon: CalendarDays,
        },
        {
            title: "Confirmed Bookings",
            value: dashboardData?.confirmedBookings ?? 0,
            description: "Successfully confirmed",
            icon: CheckCircle2,
        },
        {
            title: "Bookings on Hold",
            value: dashboardData?.onHoldBookings ?? 0,
            description: "Awaiting confirmation",
            icon: Clock3,
        },
        {
            title: "Upcoming Events",
            value: dashboardData?.upcomingEvents ?? 0,
            description: "Upcoming confirmed events",
            icon: CalendarCheck,
        },
    ];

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

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                    {summaryCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                key={card.title}
                                className="group rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-3.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:p-5"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020] sm:h-11 sm:w-11">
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
                    <p className="text-sm text-red-700">{error}</p>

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

            {/* Today's schedule and upcoming events */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Today's schedule */}
                <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2
                                className="text-xl font-medium text-[#4A0712]"
                                style={{
                                    fontFamily: "'Cormorant Garamond Variable', serif",
                                }}
                            >
                                Today's Schedule
                            </h2>
                            <p className="mt-1 text-xs text-[#9A8274]">
                                Events scheduled for today
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020]">
                            <CalendarClock size={20} />
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-20 animate-pulse rounded-xl bg-[#F3EAE1]"
                                />
                            ))}
                        </div>
                    ) : !dashboardData?.todaysSchedule.length ? (
                        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] px-4 text-center">
                            <CalendarDays
                                size={30}
                                strokeWidth={1.3}
                                className="text-[#C8B6A7]"
                            />

                            <p className="mt-3 text-sm font-medium text-[#6B554A]">
                                No events scheduled today
                            </p>

                            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#A79589]">
                                Today's bookings and event timings will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {dashboardData.todaysSchedule.map((session, index) => (
                                <div
                                    key={`${session.bookingId}-${index}`}
                                    className="rounded-xl border border-[#E8DCCF] p-4 transition-colors hover:bg-[#FAF6F0]"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <p className="font-semibold text-[#4A0712]">
                                                {session.eventType}
                                            </p>

                                            <p className="mt-1 text-xs text-[#8C786C]">
                                                {session.customerName}
                                            </p>

                                            <p className="mt-1 text-xs text-[#A79589]">
                                                {session.bookingReference}
                                            </p>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyles(session.bookingStatus)}`}
                                        >
                                            {session.bookingStatus.replace("_", " ")}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center gap-2 text-xs text-[#8C786C]">
                                        <Clock3 size={14} className="text-[#B08B52]" />
                                        <span>
                                            {formatTime(session.startAt)} – {formatTime(session.endAt)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Upcoming events */}
                <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2
                                className="text-xl font-medium text-[#4A0712]"
                                style={{
                                    fontFamily: "'Cormorant Garamond Variable', serif",
                                }}
                            >
                                Upcoming Events
                            </h2>
                            <p className="mt-1 text-xs text-[#9A8274]">
                                Your next scheduled events
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020]">
                            <CalendarCheck size={20} />
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="h-[180px] animate-pulse rounded-xl bg-[#F3EAE1]" />
                    ) : error ? (
                        <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] px-4 text-center text-sm text-[#8C786C]">
                            Upcoming event information is unavailable.
                        </div>
                    ) : (
                        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] px-4 text-center">
                            <CalendarCheck
                                size={30}
                                strokeWidth={1.3}
                                className="text-[#C8B6A7]"
                            />

                            <p className="mt-3 text-3xl font-semibold text-[#4A0712]">
                                {dashboardData?.upcomingEvents ?? 0}
                            </p>

                            <p className="mt-1 text-sm font-medium text-[#6B554A]">
                                Upcoming confirmed events
                            </p>

                            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#A79589]">
                                Total number of upcoming confirmed events.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Recent activity */}
            <section className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2
                            className="text-xl font-medium text-[#4A0712]"
                            style={{
                                fontFamily: "'Cormorant Garamond Variable', serif",
                            }}
                        >
                            Recent Activity
                        </h2>
                        <p className="mt-1 text-xs text-[#9A8274]">
                            Latest bookings from your venue
                        </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#7A1020]">
                        <Activity size={20} />
                    </div>
                </div>

                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-16 animate-pulse rounded-xl bg-[#F3EAE1]"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] text-sm text-[#8C786C]">
                        Recent activity is unavailable.
                    </div>
                ) : !dashboardData?.recentActivities.length ? (
                    <div className="flex min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E8DCCF] px-4 text-center">
                        <ClipboardList
                            size={28}
                            strokeWidth={1.3}
                            className="text-[#C8B6A7]"
                        />

                        <p className="mt-3 text-sm font-medium text-[#6B554A]">
                            No recent activity
                        </p>

                        <p className="mt-1 text-xs text-[#A79589]">
                            Booking requests and confirmations will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-[#EFE4D5]">
                        {dashboardData.recentActivities.map((activity) => (
                            <div
                                key={activity.bookingId}
                                className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EAE1] text-[#7A1020]">
                                        <ClipboardList size={18} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-[#4A0712]">
                                            {activity.customerName}
                                        </p>

                                        <p className="mt-1 text-xs text-[#8C786C]">
                                            {activity.eventType} · {activity.bookingReference}
                                        </p>

                                        <p className="mt-1 text-xs text-[#A79589]">
                                            {activity.customerMobile}
                                        </p>

                                        <p className="mt-1 text-[10px] text-[#A79589]">
                                            {formatActivityDate(activity.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`w-fit rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyles(activity.bookingStatus)}`}
                                >
                                    {activity.bookingStatus.replace("_", " ")}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default DashboardPage;
