
import { AxiosError } from "axios";
import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Smartphone,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "@/api/authApi";
import { Logo } from "@/components/common/Logo";
import { PageTransition } from "@/components/common/PageTransition";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// ============================================================
// FORM VALIDATION TYPES
// ============================================================

/*
 * Stores validation errors for individual login fields.
 *
 * Both properties are optional because an error should only
 * exist when the corresponding field fails validation.
 */
interface ValidationErrors {
    mobileNumber?: string;
    password?: string;
}

// ============================================================
// LOGIN PAGE COMPONENT
// ============================================================

export default function LoginPage() {

    // --------------------------------------------------------
    // NAVIGATION AND ACCESSIBILITY
    // --------------------------------------------------------

    // Provides programmatic navigation after successful login.
    const navigate = useNavigate();

    // Detects whether the user prefers reduced motion.
    // Animations are adjusted accordingly for accessibility.
    const shouldReduceMotion = useReducedMotion();

    // --------------------------------------------------------
    // FORM STATE
    // --------------------------------------------------------

    // Stores the mobile number entered by the user.
    const [mobileNumber, setMobileNumber] = useState("");

    // Stores the password entered by the user.
    const [password, setPassword] = useState("");

    // Controls whether the password is displayed as plain text.
    const [showPassword, setShowPassword] = useState(false);

    // Stores client-side validation errors for form fields.
    const [errors, setErrors] = useState<ValidationErrors>({});

    // Stores errors returned by the backend or network.
    const [serverError, setServerError] = useState("");

    // Prevents repeated submissions while login is processing.
    const [isLoading, setIsLoading] = useState(false);

    // ============================================================
    // FORM VALIDATION
    // ============================================================

    /*
     * Validates the Indian mobile number.
     *
     * Rules:
     * - Must contain exactly 10 digits.
     * - Must begin with a digit between 6 and 9.
     *
     * Returns an error message if invalid.
     * Returns undefined when validation succeeds.
     */
    const validateMobileNumber = (): string | undefined => {
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
            return "Please enter a valid mobile number.";
        }

        return undefined;
    };

    /*
     * Validates the password field.
     *
     * The backend remains responsible for verifying whether
     * the supplied password matches the stored credentials.
     */
    const validatePassword = (): string | undefined => {
        if (!password) {
            return "Password is required.";
        }

        return undefined;
    };

    /*
     * Runs validation for all login fields.
     *
     * Instead of stopping at the first error, this function
     * collects all validation errors and updates the form.
     *
     * Returns true only when every field is valid.
     */
    const validateForm = (): boolean => {
        const newErrors: ValidationErrors = {};

        const mobileError = validateMobileNumber();
        const passwordError = validatePassword();

        if (mobileError) {
            newErrors.mobileNumber = mobileError;
        }

        if (passwordError) {
            newErrors.password = passwordError;
        }

        // Update the form with all detected validation errors.
        setErrors(newErrors);

        // An empty error object means the form is valid.
        return Object.keys(newErrors).length === 0;
    };

    // ============================================================
    // FORM SUBMISSION AND AUTHENTICATION
    // ============================================================

    /*
     * Handles login form submission.
     *
     * Workflow:
     * 1. Prevent the browser's default form submission.
     * 2. Validate the entered credentials.
     * 3. Send credentials to the backend.
     * 4. Store the authentication response and JWT.
     * 5. Redirect according to the authenticated user's role.
     * 6. Handle backend and network errors.
     */
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        // Prevent a full browser page reload on form submission.
        event.preventDefault();

        // Clear any previous backend error before retrying.
        setServerError("");

        // Stop submission if any field fails client-side validation.
        if (!validateForm()) {
            return;
        }

        try {

            // Display the loading state while waiting for the API.
            setIsLoading(true);

            // Send the credentials to the Spring Boot login endpoint.
            const response = await loginUser({
                mobileNumber,
                password,
            });

            /*
             * ----------------------------------------------------
             * STORE AUTHENTICATION RESPONSE
             * ----------------------------------------------------
             *
             * Store the complete authentication response in
             * localStorage using the existing "auth" key.
             *
             * This includes:
             * - JWT token
             * - User ID
             * - Full name
             * - Mobile number
             * - User role
             *
             * The shared Axios interceptor can subsequently
             * retrieve the JWT for protected API requests.
             */
            localStorage.setItem(
                "auth",
                JSON.stringify(response)
            );

            /*
             * ----------------------------------------------------
             * ROLE-BASED REDIRECTION
             * ----------------------------------------------------
             *
             * OWNER and MANAGER are internal application users.
             * Both use the same management dashboard.
             *
             * CUSTOMER and ADMIN currently retain the existing
             * under-development destination because their
             * respective application flows are not implemented.
             *
             * Important:
             * This navigation is only a frontend decision.
             * Actual access permissions must be enforced by
             * Spring Security on the backend.
             */
            switch (response.role) {

                case "OWNER":
                case "MANAGER":

                    // Redirect internal users to the management dashboard.
                    navigate("/dashboard");
                    break;

                case "CUSTOMER":
                case "ADMIN":

                    // These application flows are not implemented yet.
                    navigate("/under-development");
                    break;

                default:

                    // Defensive fallback for an unexpected role.
                    navigate("/under-development");
                    break;
            }

        } catch (error) {

            // Log the technical error for development and debugging.
            console.error("Login failed:", error);

            /*
             * Check whether the error originated from an Axios
             * HTTP request so that we can inspect the response.
             */
            if (error instanceof AxiosError) {

                const status = error.response?.status;
                const responseData = error.response?.data;

                /*
                 * HTTP 401: Authentication failed.
                 * HTTP 403: Access was denied by the backend.
                 *
                 * Use a generic message instead of exposing
                 * authentication details to the user.
                 */
                if (status === 401 || status === 403) {

                    setServerError(
                        "Invalid mobile number or password."
                    );

                } else if (
                    responseData &&
                    typeof responseData.message === "string"
                ) {

                    // Display a meaningful message returned by the backend.
                    setServerError(responseData.message);

                } else if (
                    typeof responseData === "string"
                ) {

                    // Handle APIs that return a plain-text error response.
                    setServerError(responseData);

                } else {

                    // Fallback for unexpected HTTP error responses.
                    setServerError(
                        "Login failed. Please try again."
                    );
                }

            } else {

                // Handle unexpected errors outside Axios.
                setServerError(
                    "Something went wrong. Please try again."
                );
            }

        } finally {

            // Always reset the loading state after the request finishes.
            setIsLoading(false);
        }
    };

    // ============================================================
    // FIELD BLUR HANDLERS
    // ============================================================

    /*
     * Runs when the user leaves the mobile number field.
     *
     * Validates the entered number without displaying an error
     * when the field is still empty and untouched.
     */
    const handleMobileBlur = () => {

        // Avoid showing an error just because the user left
        // an empty field before entering any information.
        if (!mobileNumber) {

            setErrors((previous) => ({
                ...previous,
                mobileNumber: undefined,
            }));

            return;
        }

        // Validate the entered mobile number.
        const error = validateMobileNumber();

        // Update only the mobile number error.
        setErrors((previous) => ({
            ...previous,
            mobileNumber: error,
        }));
    };

    /*
     * Runs when the user leaves the password field.
     *
     * Avoids displaying an error when the user temporarily
     * leaves an empty password field.
     */
    const handlePasswordBlur = () => {

        if (!password) {

            setErrors((previous) => ({
                ...previous,
                password: undefined,
            }));

            return;
        }

        // Validate the entered password.
        const error = validatePassword();

        // Update only the password error.
        setErrors((previous) => ({
            ...previous,
            password: error,
        }));
    };

    // ============================================================
    // FIELD CHANGE HANDLERS
    // ============================================================

    /*
     * Handles changes to the mobile number input.
     *
     * Additional processing:
     * - Removes all non-numeric characters.
     * - Restricts the input to 10 digits.
     * - Clears the previous server error.
     * - Clears the field's validation error while editing.
     */
    const handleMobileChange = (value: string) => {

        // Keep only digits and restrict the value to 10 characters.
        const digitsOnly = value
            .replace(/\D/g, "")
            .slice(0, 10);

        setMobileNumber(digitsOnly);

        // Remove stale backend errors when the user edits the form.
        setServerError("");

        // Clear the mobile validation error once the user starts correcting it.
        if (errors.mobileNumber) {

            setErrors((previous) => ({
                ...previous,
                mobileNumber: undefined,
            }));
        }
    };

    /*
     * Handles changes to the password input.
     *
     * Updates the password, clears previous server errors
     * and removes the password validation error while editing.
     */
    const handlePasswordChange = (value: string) => {

        setPassword(value);

        // Remove stale backend errors when the user edits the form.
        setServerError("");

        // Clear the password validation error while the user is typing.
        if (errors.password) {

            setErrors((previous) => ({
                ...previous,
                password: undefined,
            }));
        }
    };

    // ============================================================
    // LOGIN PAGE UI
    // ============================================================

    return (
        <PageTransition>
            <main className="relative min-h-svh overflow-hidden bg-ivory">

                {/* =====================================================
                    BACKGROUND DECORATIONS

                    Decorative elements positioned behind the login
                    content. aria-hidden prevents screen readers from
                    treating them as meaningful content.
                    ===================================================== */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        absolute
                        -left-40
                        top-1/4
                        h-80
                        w-80
                        rounded-full
                        bg-maroon/[0.035]
                        blur-3xl
                    "
                />

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        absolute
                        -right-40
                        bottom-0
                        h-96
                        w-96
                        rounded-full
                        bg-champagne/[0.06]
                        blur-3xl
                    "
                />

                {/* =====================================================
                    HEADER

                    Displays the application logo.
                    Clicking the logo returns the user to the homepage.
                    ===================================================== */}

                <header
                    className="
                        relative
                        z-20
                        mx-auto
                        flex
                        w-full
                        max-w-[1500px]
                        px-5
                        py-5
                        sm:px-8
                        sm:py-6
                        lg:px-12
                        xl:px-16
                    "
                >
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="cursor-pointer"
                        aria-label="Return to Sudarshan Convention Hall home"
                    >
                        <Logo />
                    </button>
                </header>

                {/* =====================================================
                    LOGIN CONTENT

                    Centers the login card within the available
                    viewport space while maintaining responsive
                    spacing across mobile and desktop screens.
                    ===================================================== */}

                <section
                    className="
                        relative
                        z-10
                        flex
                        min-h-[calc(100svh-88px)]
                        items-center
                        justify-center
                        px-5
                        pb-12
                        pt-4
                        sm:px-8
                        sm:pb-16
                        sm:pt-8
                    "
                >
                    {/*
                     * Entrance animation for the login content.
                     * useReducedMotion ensures the animation respects
                     * the user's operating-system accessibility setting.
                     */}
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: shouldReduceMotion ? 0 : 20,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        transition={{
                            duration: shouldReduceMotion ? 0 : 0.65,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="w-full max-w-md"
                    >

                        {/* =================================================
                            PAGE HEADING

                            Displays the introductory text and the
                            primary heading above the login form.
                            ================================================= */}

                        <div className="mb-7 text-center sm:mb-8">

                            <p
                                className="
                                    text-xs
                                    font-semibold
                                    uppercase
                                    tracking-[0.3em]
                                    text-champagne
                                    sm:text-sm
                                "
                            >
                                Your Events, Our Place
                            </p>

                            <h1
                                className="
                                    mt-4
                                    font-heading
                                    text-[clamp(2.8rem,8vw,4.2rem)]
                                    font-medium
                                    leading-[0.95]
                                    tracking-[-0.02em]
                                    text-maroon
                                "
                            >
                                Welcome back.
                            </h1>

                            <p
                                className="
                                    mx-auto
                                    mt-4
                                    max-w-sm
                                    text-base
                                    leading-7
                                    text-muted-foreground
                                    sm:text-lg
                                    sm:leading-8
                                "
                            >
                                Sign in to continue with your booking.
                            </p>

                        </div>

                        {/* =================================================
                            LOGIN CARD

                            Contains the login form, validation messages,
                            submit button and signup navigation link.
                            ================================================= */}

                        <Card
                            className="
                                overflow-hidden
                                rounded-[1.5rem]
                                border-maroon/10
                                bg-white/70
                                p-5
                                shadow-xl
                                shadow-maroon/[0.06]
                                backdrop-blur-md
                                sm:rounded-[1.75rem]
                                sm:p-7
                            "
                        >

                            {/*
                             * noValidate disables the browser's default
                             * form validation because custom validation
                             * is already handled by our React functions.
                             */}
                            <form
                                onSubmit={handleSubmit}
                                noValidate
                                className="space-y-5"
                            >

                                {/* =================================================
                                    MOBILE NUMBER FIELD

                                    Accepts a 10-digit Indian mobile number.
                                    Validation feedback is displayed below
                                    the input when the value is invalid.
                                    ================================================= */}

                                <div className="space-y-2">

                                    <label
                                        htmlFor="mobileNumber"
                                        className="
                                            text-sm
                                            font-medium
                                            text-deep-maroon
                                            sm:text-base
                                        "
                                    >
                                        Mobile number
                                    </label>

                                    <div className="relative">

                                        {/* Decorative mobile icon inside the input. */}
                                        <Smartphone
                                            aria-hidden="true"
                                            size={19}
                                            strokeWidth={1.7}
                                            className="
                                                pointer-events-none
                                                absolute
                                                left-4
                                                top-1/2
                                                z-10
                                                -translate-y-1/2
                                                text-muted-foreground
                                            "
                                        />

                                        <Input
                                            id="mobileNumber"
                                            name="mobileNumber"
                                            type="tel"
                                            inputMode="numeric"
                                            autoComplete="tel"
                                            maxLength={10}
                                            placeholder="Enter your mobile number"
                                            value={mobileNumber}
                                            onChange={(event) =>
                                                handleMobileChange(
                                                    event.target.value
                                                )
                                            }
                                            onBlur={handleMobileBlur}
                                            className={`
                                                h-12
                                                rounded-xl
                                                bg-white/70
                                                pl-11
                                                text-base
                                                shadow-none
                                                transition-all
                                                duration-200
                                                placeholder:text-muted-foreground/60
                                                focus-visible:ring-maroon/10
                                                sm:h-13
                                                ${
                                                errors.mobileNumber
                                                    ? "border-red-400 focus-visible:border-red-400"
                                                    : "border-maroon/10 focus-visible:border-maroon/30"
                                            }
                                            `}
                                        />

                                    </div>

                                    {/* Display the mobile number validation error when present. */}
                                    {errors.mobileNumber && (
                                        <p className="text-sm text-red-600">
                                            {errors.mobileNumber}
                                        </p>
                                    )}

                                </div>

                                {/* =================================================
                                    PASSWORD FIELD

                                    Provides password input with a visibility
                                    toggle so users can reveal or hide their
                                    password while typing.
                                    ================================================= */}

                                <div className="space-y-2">

                                    <label
                                        htmlFor="password"
                                        className="
                                            text-sm
                                            font-medium
                                            text-deep-maroon
                                            sm:text-base
                                        "
                                    >
                                        Password
                                    </label>

                                    <div className="relative">

                                        {/* Decorative lock icon inside the input. */}
                                        <LockKeyhole
                                            aria-hidden="true"
                                            size={18}
                                            strokeWidth={1.7}
                                            className="
                                                pointer-events-none
                                                absolute
                                                left-4
                                                top-1/2
                                                z-10
                                                -translate-y-1/2
                                                text-muted-foreground
                                            "
                                        />

                                        <Input
                                            id="password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="current-password"
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(event) =>
                                                handlePasswordChange(
                                                    event.target.value
                                                )
                                            }
                                            onBlur={handlePasswordBlur}
                                            className={`
                                                h-12
                                                rounded-xl
                                                bg-white/70
                                                pl-11
                                                pr-12
                                                text-base
                                                shadow-none
                                                transition-all
                                                duration-200
                                                placeholder:text-muted-foreground/60
                                                focus-visible:ring-maroon/10
                                                sm:h-13
                                                ${
                                                errors.password
                                                    ? "border-red-400 focus-visible:border-red-400"
                                                    : "border-maroon/10 focus-visible:border-maroon/30"
                                            }
                                            `}
                                        />

                                        {/*
                                         * Password visibility control.
                                         * Clicking this button switches the
                                         * input between password and text types.
                                         */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (previous) => !previous
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                            className="
                                                absolute
                                                right-3
                                                top-1/2
                                                flex
                                                h-9
                                                w-9
                                                -translate-y-1/2
                                                cursor-pointer
                                                items-center
                                                justify-center
                                                rounded-lg
                                                text-muted-foreground
                                                transition-colors
                                                hover:bg-maroon/[0.04]
                                                hover:text-maroon
                                            "
                                        >
                                            {showPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>

                                    </div>

                                    {/* Display the password validation error when present. */}
                                    {errors.password && (
                                        <p className="text-sm text-red-600">
                                            {errors.password}
                                        </p>
                                    )}

                                </div>

                                {/* =================================================
                                    SERVER ERROR MESSAGE

                                    Displays authentication or network errors
                                    returned during login submission.
                                    ================================================= */}

                                {serverError && (
                                    <div
                                        role="alert"
                                        className="
                                            rounded-xl
                                            border
                                            border-red-200
                                            bg-red-50
                                            px-4
                                            py-3
                                            text-sm
                                            leading-6
                                            text-red-700
                                        "
                                    >
                                        {serverError}
                                    </div>
                                )}

                                {/* =================================================
                                    LOGIN BUTTON

                                    Submits the login form.
                                    Disabled while the authentication request
                                    is being processed to prevent duplicate
                                    submissions.
                                    ================================================= */}

                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={isLoading}
                                    className="
                                        group
                                        mt-2
                                        h-13
                                        w-full
                                        rounded-xl
                                        bg-maroon
                                        text-base
                                        font-medium
                                        text-white
                                        shadow-lg
                                        shadow-maroon/15
                                        transition-all
                                        duration-300
                                        hover:-translate-y-0.5
                                        hover:bg-deep-maroon
                                        disabled:pointer-events-none
                                        disabled:opacity-60
                                        sm:text-lg
                                    "
                                >
                                    {/* Change button text while login is processing. */}
                                    {isLoading
                                        ? "Logging in..."
                                        : "Login"}

                                    {/* Display the arrow only when the button is idle. */}
                                    {!isLoading && (
                                        <ArrowRight
                                            size={18}
                                            className="
                                                transition-transform
                                                duration-300
                                                group-hover:translate-x-1
                                            "
                                        />
                                    )}
                                </Button>

                            </form>

                            {/* =================================================
                                SIGNUP LINK

                                Redirects users who do not have an account
                                to the existing signup page.
                                ================================================= */}

                            <div
                                className="
                                    mt-6
                                    border-t
                                    border-maroon/10
                                    pt-5
                                    text-center
                                "
                            >
                                <p
                                    className="
                                        text-sm
                                        text-muted-foreground
                                        sm:text-base
                                    "
                                >
                                    Not yet registered?{" "}

                                    <Link
                                        to="/signup"
                                        className="
                                            font-semibold
                                            text-maroon
                                            underline-offset-4
                                            transition-colors
                                            hover:text-deep-maroon
                                            hover:underline
                                        "
                                    >
                                        Sign up.
                                    </Link>
                                </p>
                            </div>

                        </Card>

                        {/* =================================================
                            FOOTER

                            Displays the convention hall branding
                            beneath the login card.
                            ================================================= */}

                        <p
                            className="
                                mt-6
                                text-center
                                text-[11px]
                                font-medium
                                uppercase
                                tracking-[0.22em]
                                text-maroon/30
                                sm:text-xs
                            "
                        >
                            Sudarshan Convention Hall
                        </p>

                    </motion.div>
                </section>

            </main>
        </PageTransition>
    );
}
