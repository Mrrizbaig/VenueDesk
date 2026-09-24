import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CalendarDays, Construction } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Logo } from "@/components/common/Logo";
import { PageTransition } from "@/components/common/PageTransition";
import { Button } from "@/components/ui/button";

export default function UnderDevelopmentPage() {
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();

    return (
        <PageTransition>
            <main className="relative min-h-svh overflow-hidden bg-ivory">

                {/* =====================================================
            SUBTLE BACKGROUND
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
                        aria-label="Return to home"
                    >
                        <Logo />
                    </button>
                </header>

                {/* =====================================================
            CONTENT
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
            pb-16
            pt-8
            sm:px-8
            sm:pb-20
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
                            duration: shouldReduceMotion ? 0 : 0.7,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="
              flex
              w-full
              max-w-2xl
              flex-col
              items-center
              text-center
            "
                    >

                        {/* =================================================
                ICON
                ================================================= */}

                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: shouldReduceMotion ? 1 : 0.9,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.5,
                                delay: shouldReduceMotion ? 0 : 0.1,
                            }}
                            className="
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-2xl
                bg-maroon/[0.06]
                text-maroon
                sm:h-20
                sm:w-20
              "
                        >
                            <Construction
                                size={30}
                                strokeWidth={1.4}
                                className="sm:h-9 sm:w-9"
                            />
                        </motion.div>

                        {/* =================================================
                LABEL
                ================================================= */}

                        <p
                            className="
                mt-7
                text-xs
                font-semibold
                uppercase
                tracking-[0.3em]
                text-champagne
                sm:text-sm
              "
                        >
                            Coming soon
                        </p>

                        {/* =================================================
                HEADING
                ================================================= */}

                        <h1
                            className="
                mt-4
                font-heading
                text-[clamp(3rem,8vw,5.5rem)]
                leading-[0.9]
                tracking-[-0.025em]
                text-maroon
              "
                        >
                            We're building
                            <br />
                            something useful.
                        </h1>

                        {/* =================================================
                DESCRIPTION
                ================================================= */}

                        <p
                            className="
                mt-6
                max-w-lg
                text-base
                leading-7
                text-muted-foreground
                sm:text-lg
                sm:leading-8
              "
                        >
                            Your account is ready. The venue booking
                            experience is currently under development and
                            will be available here soon.
                        </p>

                        {/* =================================================
                SMALL STATUS
                ================================================= */}

                        <div
                            className="
                mt-7
                flex
                items-center
                gap-3
                rounded-full
                border
                border-maroon/10
                bg-white/60
                px-5
                py-3
                shadow-sm
                shadow-maroon/[0.04]
              "
                        >
                            <CalendarDays
                                size={17}
                                strokeWidth={1.6}
                                className="text-champagne"
                            />

                            <span
                                className="
                  text-sm
                  font-medium
                  text-deep-maroon
                  sm:text-base
                "
                            >
                Online booking is coming soon
              </span>
                        </div>

                        {/* =================================================
                BACK BUTTON
                ================================================= */}

                        <Button
                            variant="outline"
                            onClick={() => navigate("/")}
                            className="
                mt-8
                h-12
                rounded-full
                border-maroon/15
                bg-white/60
                px-6
                text-base
                text-maroon
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:bg-white
              "
                        >
                            <ArrowLeft size={17} />
                            Back to Home
                        </Button>

                        {/* =================================================
                VENUE NAME
                ================================================= */}

                        <p
                            className="
                mt-8
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.25em]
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