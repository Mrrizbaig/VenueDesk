
import { Routes, Route } from "react-router-dom";

import WelcomePage from "@/pages/WelcomePage";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import UnderDevelopmentPage from "@/pages/UnderDevelopmentPage";

import DashboardLayout from "@/layouts/DashboardLayout";
import DashboardPage from "@/pages/DashboardPage";
import AllBookingsPage from "@/pages/AllBookingsPage";
import ManualBookingPage from "@/pages/ManualBookingPage";

function App() {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Authenticated workspace */}
            <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardPage />} />

                {/* Booking management */}
                <Route
                    path="bookings"
                    element={<AllBookingsPage />}
                />

                {/* Manual booking creation */}
                <Route
                    path="bookings/new"
                    element={<ManualBookingPage />}
                />
            </Route>

            {/* Existing development placeholder */}
            <Route
                path="/under-development"
                element={<UnderDevelopmentPage />}
            />
        </Routes>
    );
}

export default App;
