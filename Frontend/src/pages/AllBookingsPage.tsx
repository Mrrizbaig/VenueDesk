
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Clock3,
    Users,
    RefreshCw,
    ClipboardList,
    X,
    Plus,
} from "lucide-react";

import {
    getAllBookings,
    type BookingPageResponse,
} from "@/api/bookingApi";

import type {
    BookingResponse,
    BookingStatus,
} from "@/api/dashboardApi";

interface DashboardOutletContext {
    selectedVenueId: number | null;
}

interface BookingFilters {
    search: string;
    status: BookingStatus | "";
    sessionStart: string;
    sessionEnd: string;
}

const PAGE_SIZE = 10;

const STATUS_OPTIONS: { value: BookingStatus | ""; label: string }[] = [
    { value: "", label: "All statuses" },
    { value: "ON_HOLD", label: "On Hold" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "EXPIRED", label: "Expired" },
    { value: "COMPLETED", label: "Completed" },
];

const STATUS_STYLES: Record<BookingStatus, string> = {
    ON_HOLD: "bg-amber-50 text-amber-800 border-amber-200",
    CONFIRMED: "bg-emerald-50 text-emerald-800 border-emerald-200",
    CANCELLED: "bg-red-50 text-red-800 border-red-200",
    EXPIRED: "bg-stone-100 text-stone-600 border-stone-200",
    COMPLETED: "bg-blue-50 text-blue-800 border-blue-200",
};

function formatDateTime(value: string | null | undefined): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

function formatDate(value: string | null | undefined): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

function formatStatus(status: BookingStatus): string {
    return status.replaceAll("_", " ");
}

function BookingStatusBadge({ status }: { status: BookingStatus }) {
    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${STATUS_STYLES[status]}`}
        >
            {formatStatus(status)}
        </span>
    );
}

function BookingCard({ booking }: { booking: BookingResponse }) {
    return (
        <article className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-5 transition-shadow hover:shadow-md sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#7A1020]">
                            {booking.bookingReference}
                        </span>
                        <BookingStatusBadge status={booking.status} />
                    </div>

                    <h3
                        className="mt-2 text-xl text-[#4A0712]"
                        style={{
                            fontFamily: "'Cormorant Garamond Variable', serif",
                        }}
                    >
                        {booking.customerName}
                    </h3>

                    <p className="mt-1 text-sm text-[#806F64]">
                        {booking.customerMobile}
                    </p>
                </div>

                <div className="shrink-0 text-left sm:text-right">
                    <p className="text-xs uppercase tracking-wider text-[#9A8274]">
                        Created on
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#594A43]">
                        {formatDateTime(booking.createdAt)}
                    </p>
                </div>
            </div>

            <div className="my-5 border-t border-[#F0E7DD]" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B08B52]">
                        Event
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#4A0712]">
                        {booking.eventName || booking.eventType}
                    </p>
                    {booking.eventName && (
                        <p className="mt-1 text-xs text-[#806F64]">
                            {booking.eventType}
                        </p>
                    )}
                </div>

                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B08B52]">
                        Expected guests
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-sm font-medium text-[#4A0712]">
                        <Users size={15} className="text-[#9A8274]" />
                        {booking.expectedGuestCount ?? "Not specified"}
                    </div>
                </div>

                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#B08B52]">
                        Created by
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#4A0712]">
                        {booking.createdByName || "—"}
                    </p>
                </div>
            </div>

            {booking.eventDetails && (
                <p className="mt-4 rounded-lg bg-[#FAF6F0] p-3 text-sm text-[#806F64]">
                    {booking.eventDetails}
                </p>
            )}

            <div className="mt-5 border-t border-[#F0E7DD] pt-4">
                <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#9A8274]">
                        Sessions ({booking.sessions.length})
                    </p>

                    {booking.holdExpiresAt && booking.status === "ON_HOLD" && (
                        <p className="text-xs font-medium text-amber-800">
                            Hold expires: {formatDateTime(booking.holdExpiresAt)}
                        </p>
                    )}
                </div>

                {booking.sessions.length === 0 ? (
                    <p className="text-sm text-[#9A8274]">
                        No sessions available.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {booking.sessions.map((session) => (
                            <div
                                key={session.id}
                                className="rounded-xl bg-[#FAF6F0] p-3 sm:p-4"
                            >
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                                    <div className="flex items-center gap-2 text-sm text-[#594A43]">
                                        <CalendarDays
                                            size={15}
                                            className="text-[#B08B52]"
                                        />
                                        {formatDate(session.startAt)}
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-[#594A43]">
                                        <Clock3
                                            size={15}
                                            className="text-[#B08B52]"
                                        />
                                        {formatDateTime(session.startAt)}
                                        {" – "}
                                        {formatDateTime(session.endAt)}
                                    </div>
                                </div>

                                {session.allocations.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {session.allocations.map((allocation) => (
                                            <span
                                                key={allocation.id}
                                                className="rounded-md border border-[#E8DCCF] bg-[#FFFDF9] px-2.5 py-1 text-xs text-[#594A43]"
                                            >
                                                {allocation.venueSpaceName}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </article>
    );
}

function AllBookingsPage() {
    const { selectedVenueId } =
        useOutletContext<DashboardOutletContext>();

    const navigate = useNavigate();

    const [filters, setFilters] = useState<BookingFilters>({
        search: "",
        status: "",
        sessionStart: "",
        sessionEnd: "",
    });

    // Applied filters are kept separate so typing does not trigger
    // an API request on every keystroke.
    const [appliedFilters, setAppliedFilters] = useState<BookingFilters>({
        search: "",
        status: "",
        sessionStart: "",
        sessionEnd: "",
    });

    const [page, setPage] = useState(0);
    const [result, setResult] = useState<BookingPageResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [filterError, setFilterError] = useState<string | null>(null);

    useEffect(() => {
        if (selectedVenueId === null) {
            setResult(null);
            return;
        }

        let isMounted = true;

        const loadBookings = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const response = await getAllBookings({
                    venueId: selectedVenueId,
                    status: appliedFilters.status || undefined,
                    search: appliedFilters.search.trim() || undefined,
                    sessionStart:
                        appliedFilters.sessionStart || undefined,
                    sessionEnd: appliedFilters.sessionEnd || undefined,
                    page,
                    size: PAGE_SIZE,
                });

                if (isMounted) {
                    setResult(response);
                }
            } catch (err) {
                console.error("Unable to load bookings:", err);

                if (isMounted) {
                    setError(
                        "Unable to load bookings. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadBookings();

        return () => {
            isMounted = false;
        };
    }, [selectedVenueId, page, appliedFilters]);

    const updateFilter = <K extends keyof BookingFilters>(
        key: K,
        value: BookingFilters[K]
    ) => {
        setFilters((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const applyFilters = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFilterError(null);

        // The backend requires both date boundaries together.
        if (
            Boolean(filters.sessionStart) !==
            Boolean(filters.sessionEnd)
        ) {
            setFilterError(
                "Select both the start and end date to filter by session."
            );
            return;
        }

        // The end boundary is exclusive, so it must be later.
        if (
            filters.sessionStart &&
            filters.sessionEnd &&
            filters.sessionStart >= filters.sessionEnd
        ) {
            setFilterError(
                "The end date must be later than the start date."
            );
            return;
        }

        setPage(0);
        setAppliedFilters({ ...filters });
    };

    const clearFilters = () => {
        const emptyFilters: BookingFilters = {
            search: "",
            status: "",
            sessionStart: "",
            sessionEnd: "",
        };

        setFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
        setFilterError(null);
        setPage(0);
    };

    const hasActiveFilters =
        appliedFilters.search.trim() !== "" ||
        appliedFilters.status !== "" ||
        appliedFilters.sessionStart !== "" ||
        appliedFilters.sessionEnd !== "";

    return (
        <div className="space-y-7">
            {/* Page heading */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B08B52]">
                        Booking Management
                    </p>

                    <h1
                        className="mt-1 text-4xl text-[#4A0712]"
                        style={{
                            fontFamily: "'Cormorant Garamond Variable', serif",
                        }}
                    >
                        All Bookings
                    </h1>

                    <p className="mt-2 text-sm text-[#806F64]">
                        Search, review, and manage bookings for your venue.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                    {result && (
                        <div className="text-sm text-[#806F64]">
                            <span className="font-semibold text-[#4A0712]">
                                {result.totalElements}
                            </span>{" "}
                            {result.totalElements === 1
                                ? "booking"
                                : "bookings"}{" "}
                            found
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => navigate("/dashboard/bookings/new")}
                        disabled={selectedVenueId === null}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#7A1020] px-4 text-sm font-medium text-[#FAF6F0] shadow-sm transition hover:bg-[#5C0B18] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus size={16} />
                        Add Booking
                    </button>
                </div>
            </section>

            {/* Search and filters */}
            <form
                onSubmit={applyFilters}
                className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 shadow-sm sm:p-5"
            >
                <div className="mb-4 flex items-center gap-2">
                    <Filter size={17} className="text-[#B08B52]" />
                    <h2 className="text-sm font-semibold text-[#4A0712]">
                        Search and filters
                    </h2>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                        <label
                            htmlFor="booking-search"
                            className="mb-2 block text-xs font-medium text-[#806F64]"
                        >
                            Search bookings
                        </label>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8274]"
                            />
                            <input
                                id="booking-search"
                                type="text"
                                value={filters.search}
                                onChange={(event) =>
                                    updateFilter("search", event.target.value)
                                }
                                placeholder="Booking reference, customer name or mobile"
                                className="h-11 w-full rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] pl-10 pr-3 text-sm text-[#4A0712] outline-none transition focus:border-[#B08B52] focus:ring-2 focus:ring-[#B08B52]/10"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="booking-status"
                            className="mb-2 block text-xs font-medium text-[#806F64]"
                        >
                            Booking status
                        </label>

                        <select
                            id="booking-status"
                            value={filters.status}
                            onChange={(event) =>
                                updateFilter(
                                    "status",
                                    event.target.value as BookingStatus | ""
                                )
                            }
                            className="h-11 w-full rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] px-3 text-sm text-[#4A0712] outline-none transition focus:border-[#B08B52] focus:ring-2 focus:ring-[#B08B52]/10"
                        >
                            {STATUS_OPTIONS.map((option) => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="session-start"
                            className="mb-2 block text-xs font-medium text-[#806F64]"
                        >
                            Session start
                        </label>
                        <input
                            id="session-start"
                            type="datetime-local"
                            value={filters.sessionStart}
                            onChange={(event) =>
                                updateFilter(
                                    "sessionStart",
                                    event.target.value
                                )
                            }
                            className="h-11 w-full rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] px-3 text-sm text-[#4A0712] outline-none transition focus:border-[#B08B52] focus:ring-2 focus:ring-[#B08B52]/10"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="session-end"
                            className="mb-2 block text-xs font-medium text-[#806F64]"
                        >
                            Session end (exclusive)
                        </label>
                        <input
                            id="session-end"
                            type="datetime-local"
                            value={filters.sessionEnd}
                            onChange={(event) =>
                                updateFilter(
                                    "sessionEnd",
                                    event.target.value
                                )
                            }
                            className="h-11 w-full rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] px-3 text-sm text-[#4A0712] outline-none transition focus:border-[#B08B52] focus:ring-2 focus:ring-[#B08B52]/10"
                        />
                    </div>
                </div>

                {filterError && (
                    <p className="mt-3 text-sm text-red-700">
                        {filterError}
                    </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                        type="submit"
                        disabled={isLoading || selectedVenueId === null}
                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#7A1020] px-5 text-sm font-medium text-[#FAF6F0] transition hover:bg-[#5C0B18] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Search size={15} />
                        Apply filters
                    </button>

                    <button
                        type="button"
                        onClick={clearFilters}
                        disabled={
                            !hasActiveFilters &&
                            !filters.sessionStart &&
                            !filters.sessionEnd
                        }
                        className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E8DCCF] px-4 text-sm font-medium text-[#594A43] transition hover:bg-[#FAF6F0] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <X size={15} />
                        Clear filters
                    </button>
                </div>
            </form>

            {/* Booking results */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2
                        className="text-2xl text-[#4A0712]"
                        style={{
                            fontFamily: "'Cormorant Garamond Variable', serif",
                        }}
                    >
                        Booking records
                    </h2>

                    <button
                        type="button"
                        onClick={() => {
                            // Changing the applied filters reference triggers
                            // the existing effect and reloads the current results.
                            setAppliedFilters((current) => ({ ...current }));
                        }}
                        disabled={isLoading || selectedVenueId === null}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#7A1020] transition hover:bg-[#EFE4D5] disabled:opacity-40"
                    >
                        <RefreshCw
                            size={14}
                            className={isLoading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {selectedVenueId === null ? (
                    <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] px-5 py-12 text-center">
                        <ClipboardList
                            size={30}
                            className="mx-auto text-[#B08B52]"
                        />
                        <p className="mt-3 font-medium text-[#4A0712]">
                            No venue selected
                        </p>
                        <p className="mt-1 text-sm text-[#806F64]">
                            Select a venue to view its bookings.
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center">
                        <p className="text-sm text-red-700">{error}</p>
                        <button
                            type="button"
                            onClick={() =>
                                setAppliedFilters((current) => ({ ...current }))
                            }
                            className="mt-3 text-sm font-semibold text-[#7A1020] underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : isLoading && !result ? (
                    <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] px-5 py-14 text-center">
                        <RefreshCw
                            size={22}
                            className="mx-auto animate-spin text-[#B08B52]"
                        />
                        <p className="mt-3 text-sm text-[#806F64]">
                            Loading bookings...
                        </p>
                    </div>
                ) : result && result.content.length > 0 ? (
                    <>
                        {isLoading && (
                            <p className="text-xs text-[#9A8274]">
                                Updating results...
                            </p>
                        )}

                        <div className="space-y-4">
                            {result.content.map((booking) => (
                                <BookingCard
                                    key={booking.id}
                                    booking={booking}
                                />
                            ))}
                        </div>

                        {/* Server-side pagination */}
                        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 sm:flex-row sm:items-center">
                            <p className="text-xs text-[#806F64]">
                                Page{" "}
                                <span className="font-semibold text-[#4A0712]">
                                    {result.totalPages === 0
                                        ? 0
                                        : result.currentPage + 1}
                                </span>{" "}
                                of{" "}
                                <span className="font-semibold text-[#4A0712]">
                                    {result.totalPages}
                                </span>
                                {" · "}
                                {result.totalElements} total records
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(0, current - 1)
                                        )
                                    }
                                    disabled={page === 0 || isLoading}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E8DCCF] px-3 text-xs font-medium text-[#594A43] transition hover:bg-[#FAF6F0] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={15} />
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPage((current) => current + 1)}
                                    disabled={result.last || isLoading}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#7A1020] px-3 text-xs font-medium text-[#FAF6F0] transition hover:bg-[#5C0B18] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ChevronRight size={15} />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] px-5 py-14 text-center">
                        <ClipboardList
                            size={32}
                            className="mx-auto text-[#B08B52]"
                        />
                        <h3
                            className="mt-3 text-2xl text-[#4A0712]"
                            style={{
                                fontFamily: "'Cormorant Garamond Variable', serif",
                            }}
                        >
                            No bookings found
                        </h3>
                        <p className="mt-1 text-sm text-[#806F64]">
                            Try changing your search terms or filters.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}

export default AllBookingsPage;
