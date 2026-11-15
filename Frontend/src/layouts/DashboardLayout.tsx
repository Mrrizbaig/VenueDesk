
import { useEffect, useState } from "react";
import {
    NavLink,
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    ClipboardList,
    Users,
    Wallet,
    Building2,
    Menu,
    X,
    type LucideIcon,
} from "lucide-react";

import { getMyVenues, type VenueResponse } from "../api/venueApi";

interface StoredAuth {
    token: string;
    userId: number;
    fullName: string;
    mobileNumber: string;
    role: "CUSTOMER" | "OWNER" | "MANAGER" | "ADMIN";
}

interface NavigationItem {
    label: string;
    path: string;
    icon: LucideIcon;
    ownerOnly?: boolean;
}

function getStoredAuth(): StoredAuth | null {
    try {
        const storedAuth = localStorage.getItem("auth");
        return storedAuth ? JSON.parse(storedAuth) as StoredAuth : null;
    } catch {
        return null;
    }
}

const navigationItems: NavigationItem[] = [
    { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { label: "Bookings", path: "/dashboard/bookings", icon: ClipboardList },
    { label: "Calendar", path: "/dashboard/calendar", icon: CalendarDays },
    { label: "Customers", path: "/dashboard/customers", icon: Users },
    { label: "Financial Management", path: "/dashboard/finances", icon: Wallet, ownerOnly: true },
    { label: "User Management", path: "/dashboard/users", icon: Users, ownerOnly: true },
    { label: "Venue Configuration", path: "/dashboard/venue", icon: Building2, ownerOnly: true },
];

function DashboardLayout() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const [venues, setVenues] = useState<VenueResponse[]>([]);
    const [selectedVenueId, setSelectedVenueId] = useState<number | null>(null);
    const [isLoadingVenues, setIsLoadingVenues] = useState(false);
    const [venueError, setVenueError] = useState<string | null>(null);

    const location = useLocation();
    const auth = getStoredAuth();

    const isOwner = auth?.role === "OWNER";

    useEffect(() => {
        if (!isOwner) return;

        let isMounted = true;

        const loadVenues = async () => {
            try {
                setIsLoadingVenues(true);
                setVenueError(null);

                const ownerVenues = await getMyVenues();

                if (!isMounted) return;

                setVenues(ownerVenues);

                const savedVenueId = Number(
                    localStorage.getItem("selectedVenueId")
                );

                const savedVenue = ownerVenues.find(
                    (venue) => venue.id === savedVenueId
                );

                setSelectedVenueId(
                    savedVenue?.id ?? ownerVenues[0]?.id ?? null
                );
            } catch (error) {
                console.error("Unable to load venues:", error);

                if (isMounted) {
                    setVenueError("Unable to load your venues.");
                }
            } finally {
                if (isMounted) {
                    setIsLoadingVenues(false);
                }
            }
        };

        void loadVenues();

        return () => {
            isMounted = false;
        };
    }, [isOwner]);

    useEffect(() => {
        if (selectedVenueId !== null) {
            localStorage.setItem(
                "selectedVenueId",
                String(selectedVenueId)
            );
        }
    }, [selectedVenueId]);

    const selectedVenue =
        venues.find((venue) => venue.id === selectedVenueId) ?? null;

    if (
        !auth?.token ||
        !["OWNER", "MANAGER"].includes(auth.role)
    ) {
        return <Navigate to="/login" replace />;
    }

    const visibleNavigation = navigationItems.filter(
        (item) => !item.ownerOnly || isOwner
    );

    const currentPage =
        navigationItems.find(
            (item) =>
                item.path === location.pathname ||
                (item.path !== "/dashboard" &&
                    location.pathname.startsWith(item.path))
        )?.label ?? "Dashboard";

    const initials = auth.fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    const renderNavigation = () => (
        <nav className="flex flex-col gap-1">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B9A99A]">
                Workspace
            </p>

            {visibleNavigation.map((item) => {
                const Icon = item.icon;

                return (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/dashboard"}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={({ isActive }) =>
                            [
                                "group flex items-center gap-3 rounded-xl px-3 py-3",
                                "text-sm font-medium transition-colors duration-200",
                                isActive
                                    ? "bg-[#7A1020] text-[#FAF6F0] shadow-sm"
                                    : "text-[#594A43] hover:bg-[#EFE4D5] hover:text-[#4A0712]",
                            ].join(" ")
                        }
                    >
                        <Icon size={18} strokeWidth={1.8} />
                        <span>{item.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );

    return (
        <div className="min-h-screen bg-[#FAF6F0] text-[#332722]">

            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-[#E8DCCF] bg-[#FFFDF9] md:flex">
                <div className="flex h-[82px] items-center gap-3 border-b border-[#E8DCCF] px-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7A1020] text-lg font-semibold text-[#FAF6F0]">
                        V
                    </div>

                    <div>
                        <h1
                            className="text-2xl leading-none text-[#4A0712]"
                            style={{ fontFamily: "'Cormorant Garamond Variable', serif" }}
                        >
                            VenueDesk
                        </h1>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#9A8274]">
                            Management Portal
                        </p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-7">
                    {renderNavigation()}
                </div>

                <div className="border-t border-[#E8DCCF] px-5 py-5">
                    <p className="text-xs text-[#9A8274]">Signed in as</p>
                    <p className="mt-1 text-sm font-semibold text-[#4A0712]">
                        {auth.fullName}
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#B08B52]">
                        {auth.role}
                    </p>
                </div>
            </aside>

            {/* Mobile navigation drawer */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <button
                        type="button"
                        aria-label="Close navigation menu"
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />

                    <aside className="absolute inset-y-0 left-0 flex w-[min(290px,85vw)] flex-col bg-[#FFFDF9] shadow-2xl">
                        <div className="flex h-[76px] items-center justify-between border-b border-[#E8DCCF] px-5">
                            <div>
                                <h2
                                    className="text-2xl text-[#4A0712]"
                                    style={{ fontFamily: "'Cormorant Garamond Variable', serif" }}
                                >
                                    VenueDesk
                                </h2>
                                <p className="text-[10px] uppercase tracking-wider text-[#9A8274]">
                                    Management Portal
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Close menu"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="rounded-lg p-2 text-[#594A43] hover:bg-[#EFE4D5]"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-4 py-7">
                            {renderNavigation()}
                        </div>

                        <div className="border-t border-[#E8DCCF] px-5 py-5">
                            <p className="text-sm font-semibold text-[#4A0712]">
                                {auth.fullName}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#B08B52]">
                                {auth.role}
                            </p>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main application */}
            <div className="min-h-screen md:pl-[260px]">

                {/* Header */}
                <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between gap-3 border-b border-[#E8DCCF] bg-[#FFFDF9]/95 px-4 py-3 backdrop-blur-sm sm:px-7">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            aria-label="Open navigation menu"
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="rounded-lg p-2 text-[#4A0712] hover:bg-[#EFE4D5] md:hidden"
                        >
                            <Menu size={22} />
                        </button>

                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B08B52]">
                                VenueDesk
                            </p>
                            <h2 className="truncate text-lg font-semibold text-[#4A0712]">
                                {currentPage}
                            </h2>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">

                        {/* Desktop-only venue selector */}
                        {isOwner && (
                            <div className="hidden items-center gap-2 md:flex">
                                <Building2
                                    size={17}
                                    className="text-[#9A8274]"
                                />

                                <select
                                    aria-label="Select venue"
                                    value={selectedVenueId ?? ""}
                                    onChange={(event) =>
                                        setSelectedVenueId(Number(event.target.value))
                                    }
                                    disabled={isLoadingVenues || venues.length === 0}
                                    className="h-10 max-w-[210px] rounded-lg border border-[#E8DCCF] bg-[#FFFDF9] px-3 text-sm font-medium text-[#4A0712] outline-none focus:border-[#B08B52] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isLoadingVenues && (
                                        <option value="">Loading venues...</option>
                                    )}

                                    {!isLoadingVenues && venues.length === 0 && (
                                        <option value="">No venues available</option>
                                    )}

                                    {venues.map((venue) => (
                                        <option key={venue.id} value={venue.id}>
                                            {venue.name}
                                            {!venue.active ? " (Inactive)" : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold text-[#4A0712]">
                                {auth.fullName}
                            </p>
                            <p className="text-[10px] uppercase tracking-wider text-[#9A8274]">
                                {auth.role}
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9C4A5] bg-[#EFE4D5] text-sm font-semibold text-[#7A1020]">
                            {initials || "U"}
                        </div>
                    </div>
                </header>

                {isOwner && venueError && (
                    <div className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-7">
                        {venueError}
                    </div>
                )}

                <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-8">
                    <Outlet
                        context={{
                            selectedVenueId,
                            selectedVenue,
                            venues,
                            setSelectedVenueId,
                            isLoadingVenues,
                            venueError,
                        }}
                    />
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
