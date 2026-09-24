import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowRight,
    Check,
    Eye,
    EyeOff,
    LockKeyhole,
    Smartphone,
    UserRound,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";

import { registerUser } from "@/api/authApi";
import { Logo } from "@/components/common/Logo";
import { PageTransition } from "@/components/common/PageTransition";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ValidationErrors {
    fullName?: string;
    mobileNumber?: string;
    password?: string;
    confirmPassword?: string;
}

export default function SignupPage() {
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();

    const [fullName, setFullName] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [errors, setErrors] = useState<ValidationErrors>({});
    const [serverError, setServerError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [registrationSuccess, setRegistrationSuccess] = useState(false);

    // ============================================================
    // VALIDATION
    // ============================================================

    const validateFullName = (): string | undefined => {
        const value = fullName.trim();

        if (!value) {
            return "Full name is required.";
        }

        if (value.length < 3) {
            return "Full name must be at least 3 characters.";
        }

        if (value.length > 100) {
            return "Full name cannot exceed 100 characters.";
        }

        return undefined;
    };

    const validateMobileNumber = (): string | undefined => {
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
            return "Please enter a valid mobile number.";
        }

        return undefined;
    };

    const validatePassword = (): string | undefined => {
        if (password.length < 5 || password.length > 72) {
            return "Password must be between 5 and 72 characters.";
        }

        return undefined;
    };

    const validateConfirmPassword = (): string | undefined => {
        if (!confirmPassword) {
            return "Please confirm your password.";
        }

        if (password !== confirmPassword) {
            return "Passwords do not match.";
        }

        return undefined;
    };

    const validateForm = (): boolean => {
        const newErrors: ValidationErrors = {};

        const fullNameError = validateFullName();
        const mobileError = validateMobileNumber();
        const passwordError = validatePassword();
        const confirmPasswordError = validateConfirmPassword();

        if (fullNameError) {
            newErrors.fullName = fullNameError;
        }

        if (mobileError) {
            newErrors.mobileNumber = mobileError;
        }

        if (passwordError) {
            newErrors.password = passwordError;
        }

        if (confirmPasswordError) {
            newErrors.confirmPassword = confirmPasswordError;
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

            await registerUser({
                fullName: fullName.trim(),
                mobileNumber,
                password,
                confirmPassword,
            });

            // Do not navigate immediately.
            // Show the success dialog first.
            setRegistrationSuccess(true);
        } catch (error) {
            console.error("Registration failed:", error);

            if (error instanceof AxiosError) {
                const status = error.response?.status;
                const responseData = error.response?.data;

                if (status === 409) {
                    setServerError(
                        "An account with this mobile number already exists."
                    );
                } else if (
                    responseData &&
                    typeof responseData.message === "string"
                ) {
                    setServerError(responseData.message);
                } else if (typeof responseData === "string") {
                    setServerError(responseData);
                } else {
                    setServerError(
                        "Registration failed. Please try again."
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
    // FIELD BLUR HANDLERS
    // ============================================================

    const handleFullNameBlur = () => {
        const error = validateFullName();

        setErrors((previous) => ({
            ...previous,
            fullName: error,
        }));
    };

    const handleMobileBlur = () => {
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

    const handleConfirmPasswordBlur = () => {
        if (!confirmPassword) {
            setErrors((previous) => ({
                ...previous,
                confirmPassword: undefined,
            }));
            return;
        }

        const error = validateConfirmPassword();

        setErrors((previous) => ({
            ...previous,
            confirmPassword: error,
        }));
    };

    // ============================================================
    // FIELD CHANGE HANDLERS
    // ============================================================

    const handleFullNameChange = (value: string) => {
        setFullName(value);
        setServerError("");

        if (errors.fullName) {
            setErrors((previous) => ({
                ...previous,
                fullName: undefined,
            }));
        }
    };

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

        if (
            confirmPassword &&
            value === confirmPassword
        ) {
            setErrors((previous) => ({
                ...previous,
                confirmPassword: undefined,
            }));
        }
    };

    const handleConfirmPasswordChange = (
        value: string
    ) => {
        setConfirmPassword(value);
        setServerError("");

        if (errors.confirmPassword) {
            setErrors((previous) => ({
                ...previous,
                confirmPassword: undefined,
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
                    SIGNUP CONTENT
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
                                Begin Your Booking
                            </p>

                            <h1
                                className="
                                    mt-4
                                    font-heading
                                    text-[clamp(2.7rem,8vw,4rem)]
                                    font-medium
                                    leading-[0.98]
                                    tracking-[-0.025em]
                                    text-maroon
                                "
                            >
                                Create an account.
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
                                Create your account to start booking
                                Sudarshan Convention Hall.
                            </p>

                        </div>

                        {/* =================================================
                            SIGNUP CARD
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
                                    FULL NAME
                                    ================================================= */}

                                <div className="space-y-2">

                                    <label
                                        htmlFor="fullName"
                                        className="
                                            text-sm
                                            font-medium
                                            text-deep-maroon
                                            sm:text-base
                                        "
                                    >
                                        Full name
                                    </label>

                                    <div className="relative">

                                        <UserRound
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
                                            id="fullName"
                                            name="fullName"
                                            type="text"
                                            autoComplete="name"
                                            placeholder="Enter your full name"
                                            value={fullName}
                                            onChange={(event) =>
                                                handleFullNameChange(
                                                    event.target.value
                                                )
                                            }
                                            onBlur={handleFullNameBlur}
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
                                                errors.fullName
                                                    ? "border-red-400 focus-visible:border-red-400"
                                                    : "border-maroon/10 focus-visible:border-maroon/30"
                                            }
                                            `}
                                        />

                                    </div>

                                    {errors.fullName && (
                                        <p className="text-sm text-red-600">
                                            {errors.fullName}
                                        </p>
                                    )}

                                </div>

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
                                            autoComplete="new-password"
                                            placeholder="Create a password"
                                            maxLength={72}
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
                                    CONFIRM PASSWORD
                                    ================================================= */}

                                <div className="space-y-2">

                                    <label
                                        htmlFor="confirmPassword"
                                        className="
                                            text-sm
                                            font-medium
                                            text-deep-maroon
                                            sm:text-base
                                        "
                                    >
                                        Confirm password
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
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="new-password"
                                            placeholder="Confirm your password"
                                            maxLength={72}
                                            value={confirmPassword}
                                            onChange={(event) =>
                                                handleConfirmPasswordChange(
                                                    event.target.value
                                                )
                                            }
                                            onBlur={
                                                handleConfirmPasswordBlur
                                            }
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
                                                errors.confirmPassword
                                                    ? "border-red-400 focus-visible:border-red-400"
                                                    : "border-maroon/10 focus-visible:border-maroon/30"
                                            }
                                            `}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    (previous) => !previous
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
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
                                            {showConfirmPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>

                                    </div>

                                    {errors.confirmPassword && (
                                        <p className="text-sm text-red-600">
                                            {errors.confirmPassword}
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
                                    CREATE ACCOUNT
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
                                        ? "Creating account..."
                                        : "Create Account"}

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
                                LOGIN LINK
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
                                    Already have an account?{" "}

                                    <Link
                                        to="/login"
                                        className="
                                            font-semibold
                                            text-maroon
                                            underline-offset-4
                                            transition-colors
                                            hover:text-deep-maroon
                                            hover:underline
                                        "
                                    >
                                        Login.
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

                {/* =====================================================
                    REGISTRATION SUCCESS DIALOG
                    ===================================================== */}

                {registrationSuccess && (
                    <div
                        className="
                            fixed
                            inset-0
                            z-50
                            flex
                            items-center
                            justify-center
                            bg-deep-maroon/20
                            px-5
                            backdrop-blur-sm
                        "
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="registration-success-title"
                    >
                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: shouldReduceMotion ? 1 : 0.96,
                                y: shouldReduceMotion ? 0 : 10,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                                y: 0,
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.3,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="
                                w-full
                                max-w-sm
                                rounded-[1.5rem]
                                border
                                border-maroon/10
                                bg-ivory
                                p-6
                                text-center
                                shadow-2xl
                                shadow-maroon/20
                                sm:p-8
                            "
                        >
                            <div
                                className="
                                    mx-auto
                                    flex
                                    h-14
                                    w-14
                                    items-center
                                    justify-center
                                    rounded-full
                                    bg-maroon/10
                                    text-maroon
                                "
                            >
                                <Check
                                    size={27}
                                    strokeWidth={2}
                                />
                            </div>

                            <p
                                className="
                                    mt-5
                                    text-xs
                                    font-semibold
                                    uppercase
                                    tracking-[0.28em]
                                    text-champagne
                                "
                            >
                                Welcome to Sudarshan
                            </p>

                            <h2
                                id="registration-success-title"
                                className="
                                    mt-3
                                    font-heading
                                    text-[clamp(2rem,7vw,2.8rem)]
                                    leading-[1]
                                    tracking-[-0.02em]
                                    text-maroon
                                "
                            >
                                Account successfully created.
                            </h2>

                            <p
                                className="
                                    mx-auto
                                    mt-4
                                    max-w-xs
                                    text-sm
                                    leading-6
                                    text-muted-foreground
                                    sm:text-base
                                    sm:leading-7
                                "
                            >
                                Your account is ready. Log in to continue
                                with your venue booking.
                            </p>

                            <Button
                                type="button"
                                onClick={() => navigate("/login")}
                                className="
                                    mt-7
                                    h-12
                                    w-full
                                    rounded-xl
                                    bg-maroon
                                    text-base
                                    text-white
                                    shadow-lg
                                    shadow-maroon/15
                                    transition-all
                                    duration-300
                                    hover:-translate-y-0.5
                                    hover:bg-deep-maroon
                                "
                            >
                                Login to your account
                                <ArrowRight size={18} />
                            </Button>
                        </motion.div>
                    </div>
                )}

            </main>
        </PageTransition>
    );
}