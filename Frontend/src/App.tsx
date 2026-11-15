
import { Routes, Route } from "react-router-dom";

import WelcomePage from "@/pages/WelcomePage";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import UnderDevelopmentPage from "@/pages/UnderDevelopmentPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import DashboardPage from "@/pages/DashboardPage";

function App() {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Authenticated dashboard with a shared layout */}
            <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardPage />} />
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
