import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Plus, CalendarDays, Loader2 } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";

import {
    getMonthlyCalendar,
    type CalendarMonthResponse,
    type CalendarSessionResponse,
} from "@/api/calendarApi";

interface DashboardOutletContext {
    selectedVenueId: number | null;
}

interface AvailableSlot {
    timingPresetId: number;
    timingPresetName: string;
    venueSpaceId: number;
    venueSpaceName: string;
}

function getDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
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

    return "Unable to load the calendar. Please try again.";
}

function CalendarPage() {
    const navigate = useNavigate();

    const { selectedVenueId } =
        useOutletContext<DashboardOutletContext>();

    const today = useMemo(() => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return date;
    }, []);

    const [selectedDate, setSelectedDate] = useState<Date>(today);
    const [displayedMonth, setDisplayedMonth] = useState<Date>(today);

    const [calendar, setCalendar] =
        useState<CalendarMonthResponse | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset date selection when the owner switches venues.
    useEffect(() => {
        setSelectedDate(today);
        setDisplayedMonth(today);
    }, [selectedVenueId, today]);

    // Fetch calendar data whenever the selected venue or month changes.
    useEffect(() => {
        if (selectedVenueId === null) {
            setCalendar(null);
            return;
        }

        let isMounted = true;

        const loadCalendar = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const response = await getMonthlyCalendar(
                    selectedVenueId,
                    displayedMonth.getFullYear(),
                    displayedMonth.getMonth() + 1
                );

                if (isMounted) {
                    setCalendar(response);
                }
            } catch (requestError) {
                console.error("Unable to load calendar:", requestError);

                if (isMounted) {
                    setCalendar(null);
                    setError(getApiErrorMessage(requestError));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadCalendar();

        return () => {
            isMounted = false;
        };
    }, [selectedVenueId, displayedMonth]);

    const sessions = calendar?.sessions ?? [];
    const spaces = calendar?.spaces ?? [];
    const timingPresets = calendar?.timingPresets ?? [];

    const getSessionsForDate = (date: Date) => {
        const dateKey = getDateKey(date);

        return sessions.filter(
            (session) =>
                session.sessionDate === dateKey &&
                session.sessionStatus === "ACTIVE"
        );
    };

    // Calculate availability using preset-space combinations.
    const getAvailableSlotsForDate = (date: Date): AvailableSlot[] => {
        const dateSessions = getSessionsForDate(date);

        return timingPresets.flatMap((preset) => {
            const allocatedSpaceIds = new Set(
                dateSessions
                    .filter(
                        (session) => session.timingPresetId === preset.id
                    )
                    .flatMap((session) =>
                        session.allocations.map(
                            (allocation) => allocation.venueSpaceId
                        )
                    )
            );

            return spaces
                .filter(
                    (space) => !allocatedSpaceIds.has(space.id)
                )
                .map((space) => ({
                    timingPresetId: preset.id,
                    timingPresetName: preset.name,
                    venueSpaceId: space.id,
                    venueSpaceName: space.name,
                }));
        });
    };

    const selectedDateSessions =
        getSessionsForDate(selectedDate);

    const selectedDateAvailableSlots =
        getAvailableSlotsForDate(selectedDate);

    // Available dates have no bookings but have at least one available slot.
    const availableDates = useMemo(() => {
        if (!calendar) return [];

        const dates: Date[] = [];

        const daysInMonth = new Date(
            calendar.year,
            calendar.month,
            0
        ).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(
                calendar.year,
                calendar.month - 1,
                day
            );

            if (
                getSessionsForDate(date).length === 0 &&
                getAvailableSlotsForDate(date).length > 0
            ) {
                dates.push(date);
            }
        }

        return dates;
    }, [calendar, sessions]);

    // Partially booked dates still have at least one available combination.
    const bookedDates = useMemo(() => {
        if (!calendar) return [];

        const dates: Date[] = [];

        const daysInMonth = new Date(
            calendar.year,
            calendar.month,
            0
        ).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(
                calendar.year,
                calendar.month - 1,
                day
            );

            if (
                getSessionsForDate(date).length > 0 &&
                getAvailableSlotsForDate(date).length > 0
            ) {
                dates.push(date);
            }
        }

        return dates;
    }, [calendar, sessions]);

    // Fully booked dates have existing bookings and no remaining combinations.
    const fullyBookedDates = useMemo(() => {
        if (!calendar) return [];

        const dates: Date[] = [];

        const daysInMonth = new Date(
            calendar.year,
            calendar.month,
            0
        ).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(
                calendar.year,
                calendar.month - 1,
                day
            );

            if (
                getSessionsForDate(date).length > 0 &&
                getAvailableSlotsForDate(date).length === 0
            ) {
                dates.push(date);
            }
        }

        return dates;
    }, [calendar, sessions]);

    const bookedDateCount = bookedDates.length + fullyBookedDates.length;

    const handleCreateBooking = () => {
        navigate("/dashboard/bookings/new", {
            state: {
                sessionDate: getDateKey(selectedDate),
            },
        });
    };

    if (selectedVenueId === null) {
        return (
            <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-8 text-center">
                <CalendarDays
                    size={28}
                    className="mx-auto text-[#7A1020]"
                />

                <h2 className="mt-3 font-semibold text-[#4A0712]">
                    No venue selected
                </h2>

                <p className="mt-1 text-sm text-[#9A8274]">
                    Select a venue to view its calendar.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6">

            <div>
                <div className="flex items-center gap-2 text-[#B08B52]">
                    <CalendarDays size={18} />

                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                        Venue availability
                    </span>
                </div>

                <h1 className="mt-2 text-2xl font-semibold text-[#4A0712] sm:text-3xl">
                    Venue Calendar
                </h1>

                <p className="mt-1 text-sm text-[#9A8274]">
                    View bookings and available dates for your venue.
                </p>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 shadow-sm sm:p-6">

                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-[#4A0712]">
                        Select a date
                    </h2>

                    <p className="mt-1 text-xs text-[#9A8274]">
                        Choose a date to view bookings and available slots.
                    </p>
                </div>

                <div className="flex justify-center">
                    {isLoading && !calendar ? (
                        <div className="flex min-h-[300px] items-center justify-center">
                            <Loader2
                                size={26}
                                className="animate-spin text-[#7A1020]"
                            />
                        </div>
                    ) : (
                        <Calendar
                            mode="single"
                            month={displayedMonth}
                            onMonthChange={setDisplayedMonth}
                            selected={selectedDate}
                            onSelect={(date) => {
                                if (date) {
                                    setSelectedDate(date);
                                }
                            }}
                            disabled={{
                                before: today,
                            }}
                            modifiers={{
                                booked: bookedDates,
                                available: availableDates,
                                fullyBooked: fullyBookedDates,
                            }}
                            modifiersClassNames={{
                                // These classes are applied to the day cell.
                                // The child button receives the actual visible styling.
                                booked:
                                    "[&>button]:!rounded-lg [&>button]:!bg-[#F1E6D8] [&>button]:!text-[#7A1020] [&>button]:!border [&>button]:!border-[#B08B52]",

                                available:
                                    "[&>button]:!rounded-lg [&>button]:!bg-[#CDEBD8] [&>button]:!text-[#125C38] [&>button]:!border [&>button]:!border-[#5FAF80]",

                                fullyBooked:
                                    "[&>button]:!rounded-lg [&>button]:!bg-[#7A1020] [&>button]:!text-white [&>button]:!border [&>button]:!border-[#7A1020]",
                            }}
                            classNames={{
                                today: "!bg-transparent",
                                day_button:
                                    "!rounded-lg !ring-0 !ring-offset-0 focus:!ring-0 focus-visible:!ring-0",
                            }}
                            className="!border-0 !bg-transparent"
                        />
                    )}
                </div>

                {/* Date status legend */}
                <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-3 border-t border-[#E8DCCF] pt-4 text-xs text-[#806F64]">
                    <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-[#F1E6D8] ring-1 ring-[#B08B52]" />
                        Partially booked
                    </span>

                    <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-[#CDEBD8] ring-1 ring-[#5FAF80]" />
                        Available
                    </span>

                    <span className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-sm bg-[#7A1020]" />
                        Fully booked
                    </span>
                </div>

                {/* Monthly summary */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#E8DCCF] bg-[#FAF6F0] p-4">
                        <p className="text-xs text-[#9A8274]">
                            Dates booked
                        </p>

                        <p className="mt-1 text-2xl font-semibold text-[#7A1020]">
                            {isLoading ? "—" : bookedDateCount}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#E8DCCF] bg-[#FAF6F0] p-4">
                        <p className="text-xs text-[#9A8274]">
                            Available dates
                        </p>

                        <p className="mt-1 text-2xl font-semibold text-emerald-700">
                            {isLoading ? "—" : availableDates.length}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleCreateBooking}
                    disabled={
                        isLoading ||
                        !calendar ||
                        selectedDateAvailableSlots.length === 0
                    }
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#7A1020] px-4 text-sm font-semibold text-[#FAF6F0] transition hover:bg-[#5D0B18] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={18} />
                    Create a booking
                </button>
            </div>

            {/* Selected date details */}
            <section className="rounded-2xl border border-[#E8DCCF] bg-[#FFFDF9] p-4 shadow-sm sm:p-6">

                <div className="mb-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B08B52]">
                        Selected date
                    </p>

                    <h2 className="mt-1 text-xl font-semibold text-[#4A0712]">
                        {selectedDate.toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                        })}
                    </h2>
                </div>

                <div>
                    <h3 className="mb-3 text-sm font-semibold text-[#4A0712]">
                        Bookings ({selectedDateSessions.length})
                    </h3>

                    {selectedDateSessions.length === 0 ? (
                        <p className="rounded-xl bg-[#FAF6F0] px-4 py-5 text-sm text-[#9A8274]">
                            No bookings on this date.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {selectedDateSessions.map(
                                (session: CalendarSessionResponse) => (
                                    <div
                                        key={session.sessionId}
                                        className="rounded-xl border border-[#E8DCCF] p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div>
                                                <p className="font-semibold text-[#4A0712]">
                                                    {session.eventName ||
                                                        session.eventType}
                                                </p>

                                                <p className="mt-1 text-xs text-[#9A8274]">
                                                    {session.customerName}
                                                </p>
                                            </div>

                                            <span
                                                className={[
                                                    "rounded-full px-2.5 py-1 text-[10px] font-semibold",
                                                    session.bookingStatus === "CONFIRMED"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-amber-50 text-amber-700",
                                                ].join(" ")}
                                            >
                                                {session.bookingStatus.replace(
                                                    "_",
                                                    " "
                                                )}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#806F64]">
                                            <span className="rounded-lg bg-[#F1E6D8] px-2.5 py-1.5 font-medium text-[#7A1020]">
                                                {session.timingPresetName ??
                                                    "Preset unavailable"}
                                            </span>

                                            <span>
                                                {session.allocations
                                                    .map(
                                                        (allocation) =>
                                                            allocation.venueSpaceName
                                                    )
                                                    .join(", ")}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-[10px] text-[#B9A99A]">
                                            {session.bookingReference}
                                        </p>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>

                <div className="mt-6">
                    <h3 className="mb-3 text-sm font-semibold text-[#4A0712]">
                        Available Bookings ({selectedDateAvailableSlots.length})
                    </h3>

                    {selectedDateAvailableSlots.length === 0 ? (
                        <p className="rounded-xl bg-[#FAF6F0] px-4 py-5 text-sm text-[#9A8274]">
                            No available spaces or timing presets on this date.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {selectedDateAvailableSlots.map((slot) => (
                                <div
                                    key={`${slot.timingPresetId}-${slot.venueSpaceId}`}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3"
                                >
                                    <span className="text-sm font-medium text-[#4A0712]">
                                        {slot.venueSpaceName}
                                    </span>

                                    <span className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700">
                                        {slot.timingPresetName}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default CalendarPage;
