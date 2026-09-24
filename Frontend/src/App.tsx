import { Routes, Route } from "react-router-dom";

import WelcomePage from "@/pages/WelcomePage";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import UnderDevelopmentPage from "@/pages/UnderDevelopmentPage";

function App() {
  return (
      <Routes>
        <Route path="/" element={<WelcomePage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/signup" element={<SignupPage />} />

        <Route
            path="/under-development"
            element={<UnderDevelopmentPage />}
        />
      </Routes>
  );
}

export default App;