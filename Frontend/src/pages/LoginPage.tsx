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

interface ValidationErrors {
    mobileNumber?: string;
    password?: string;
}

export default function LoginPage() {
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();

    const [mobileNumber, setMobileNumber] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [errors, setErrors] = useState<ValidationErrors>({});
    const [serverError, setServerError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // ============================================================
    // VALIDATION
    // ============================================================

    const validateMobileNumber = (): string | undefined => {
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
            return "Please enter a valid mobile number.";
        }

        return undefined;
    };

    const validatePassword = (): string | undefined => {
        if (!password) {
            return "Password is required.";
        }

        return undefined;
    };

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

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // ============================================================
    // SUBMIT
    // ============================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setServerError("");

        if (!validateForm()) {
            return;
        }

        try {
            setIsLoading(true);

            const response = await loginUser({
                mobileNumber,
                password,
            });

            /*
             * Store the authentication response.
             *
             * The JWT will later be used by Axios when making
             * protected requests to the Spring Boot backend.
             */
            localStorage.setItem(
                "auth",
                JSON.stringify(response)
            );

            /*
             * Login successful.
             *
             * The actual booking/dashboard functionality is
             * still under development.
             */
            navigate("/under-development");

        } catch (error) {
            console.error("Login failed:", error);

            if (error instanceof AxiosError) {
                const status = error.response?.status;
                const responseData = error.response?.data;

                if (status === 401 || status === 403) {
                    setServerError(
                        "Invalid mobile number or password."
                    );
                } else if (
                    responseData &&
                    typeof responseData.message === "string"
                ) {
                    setServerError(responseData.message);
                } else if (
                    typeof responseData === "string"
                ) {
                    setServerError(responseData);
                } else {
                    setServerError(
                        "Login failed. Please try again."
                    );
                }
            } else {
                setServerError(
                    "Something went wrong. Please try again."
                );
            }
        } finally {
            setIsLoading(false);
        }
    };

    // ============================================================
    // BLUR HANDLERS
    // ============================================================

    const handleMobileBlur = () => {
        /*
         * Do not show an error when the user simply leaves
         * an untouched/empty field.
         *
         * Submit will still catch the empty field.
         */
        if (!mobileNumber) {
            setErrors((previous) => ({
                ...previous,
                mobileNumber: undefined,
            }));

            return;
        }

        const error = validateMobileNumber();

        setErrors((previous) => ({
            ...previous,
            mobileNumber: error,
        }));
    };

    const handlePasswordBlur = () => {
        /*
         * Do not show an error merely because the user
         * temporarily left the password field empty.
         *
         * Submit will catch an empty password.
         */
        if (!password) {
            setErrors((previous) => ({
                ...previous,
                password: undefined,
            }));

            return;
        }

        const error = validatePassword();

        setErrors((previous) => ({
            ...previous,
            password: error,
        }));
    };

    // ============================================================
    // CHANGE HANDLERS
    // ============================================================

    const handleMobileChange = (value: string) => {
        const digitsOnly = value
            .replace(/\D/g, "")
            .slice(0, 10);

        setMobileNumber(digitsOnly);
        setServerError("");

        if (errors.mobileNumber) {
            setErrors((previous) => ({
                ...previous,
                mobileNumber: undefined,
            }));
        }
    };

    const handlePasswordChange = (value: string) => {
        setPassword(value);
        setServerError("");

        if (errors.password) {
            setErrors((previous) => ({
                ...previous,
                password: undefined,
            }));
        }
    };

    return (
        <PageTransition>
            <main className="relative min-h-svh overflow-hidden bg-ivory">

                {/* =====================================================
                    BACKGROUND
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
                            HEADING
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

                            <form
                                onSubmit={handleSubmit}
                                noValidate
                                className="space-y-5"
                            >

                                {/* =================================================
                                    MOBILE NUMBER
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

                                    {errors.mobileNumber && (
                                        <p className="text-sm text-red-600">
                                            {errors.mobileNumber}
                                        </p>
                                    )}

                                </div>

                                {/* =================================================
                                    PASSWORD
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

                                    {errors.password && (
                                        <p className="text-sm text-red-600">
                                            {errors.password}
                                        </p>
                                    )}

                                </div>

                                {/* =================================================
                                    SERVER ERROR
                                    ================================================= */}

                                {serverError && (
                                    <div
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
                                    {isLoading
                                        ? "Logging in..."
                                        : "Login"}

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