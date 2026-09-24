import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowRight,
    Gem,
    MapPin,
    Phone,
    Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Logo } from "@/components/common/Logo";
import { PageTransition } from "@/components/common/PageTransition";
import { Button } from "@/components/ui/button";

const features = [
    {
        icon: Sparkles,
        number: "01",
        title: "3 Spacious Floors",
        description:
            "Room to host celebrations, gatherings and special occasions.",
    },
    {
        icon: MapPin,
        number: "02",
        title: "Prime Location",
        description:
            "Conveniently located near Malika Hospital and the railway station.",
    },
    {
        icon: Gem,
        number: "03",
        title: "Made for Celebrations",
        description:
            "A welcoming space for weddings, functions and memorable occasions.",
    },
];

export default function WelcomePage() {
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();

    const entranceTransition = {
        duration: shouldReduceMotion ? 0 : 0.7,
        ease: [0.22, 1, 0.36, 1] as const,
    };

    return (
        <PageTransition>
            <main className="min-h-svh overflow-x-hidden bg-ivory text-foreground">

                {/* =====================================================
            SUBTLE BACKGROUND LIGHT
            ===================================================== */}

                <div
                    aria-hidden="true"
                    className="
            pointer-events-none
            fixed
            -left-48
            top-1/3
            h-96
            w-96
            rounded-full
            bg-maroon/[0.035]
            blur-3xl
          "
                />

                <div
                    aria-hidden="true"
                    className="
            pointer-events-none
            fixed
            -right-48
            bottom-0
            h-96
            w-96
            rounded-full
            bg-champagne/[0.05]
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
            items-center
            px-5
            py-5
            sm:px-8
            sm:py-6
            lg:px-12
            xl:px-16
          "
                >
                    <Logo />
                </header>

                {/* =====================================================
            HERO
            ===================================================== */}

                <section
                    className="
            relative
            z-10
            mx-auto
            w-full
            max-w-[1500px]
            px-5
            pb-12
            pt-5
            sm:px-8
            sm:pb-16
            sm:pt-10
            lg:px-12
            lg:pb-20
            lg:pt-12
            xl:px-16
          "
                >
                    <div
                        className="
              grid
              items-start
              gap-10
              lg:grid-cols-[0.88fr_1.12fr]
              lg:items-center
              lg:gap-14
              xl:gap-20
            "
                    >

                        {/* =================================================
                HERO CONTENT
                ================================================= */}

                        <motion.div
                            initial={{
                                opacity: 0,
                                x: shouldReduceMotion ? 0 : -24,
                            }}
                            animate={{
                                opacity: 1,
                                x: 0,
                            }}
                            transition={entranceTransition}
                            className="max-w-2xl"
                        >

                            {/* Small eyebrow */}
                            <p
                                className="
                  mb-4
                  text-xs
                  font-semibold
                  uppercase
                  tracking-[0.28em]
                  text-champagne
                  sm:mb-5
                  sm:text-sm
                "
                            >
                                Your Events, Our Place
                            </p>

                            {/* Main heading */}
                            <h1
                                className="
                  max-w-[760px]
                  font-heading
                  text-[clamp(4.6rem,17vw,8rem)]
                  font-semibold
                  leading-[0.8]
                  tracking-[-0.03em]
                  text-maroon
                  sm:text-[clamp(4rem,8.5vw,8rem)]
                  sm:leading-[0.82]
                  sm:tracking-[-0.025em]
                "
                            >
                <span className="block">
                  Sudarshan
                </span>

                                <span
                                    className="
                    mt-2
                    block
                    text-[0.72em]
                    text-deep-maroon
                    sm:mt-3
                  "
                                >
                  Convention Hall
                </span>
                            </h1>

                            {/* Main message */}
                            <div className="mt-7 max-w-lg sm:mt-8">

                                <p
                                    className="
                    font-heading
                    text-[clamp(2rem,3.2vw,2.6rem)]
                    leading-[1.05]
                    text-deep-maroon
                  "
                                >
                                    One place.
                                    <br />
                                    Every occasion.
                                </p>

                                <p
                                    className="
                    mt-4
                    max-w-md
                    text-base
                    leading-7
                    text-muted-foreground
                    sm:text-lg
                    sm:leading-8
                  "
                                >
                                    Bring your special moments together at
                                    Sudarshan Convention Hall.
                                </p>

                            </div>

                            {/* Main CTA */}
                            <div className="mt-7 sm:mt-9">

                                <Button
                                    size="lg"
                                    onClick={() => navigate("/login")}
                                    className="
                    group
                    h-12
                    rounded-full
                    bg-maroon
                    px-6
                    text-base
                    text-white
                    shadow-lg
                    shadow-maroon/20
                    transition-all
                    duration-300
                    hover:-translate-y-0.5
                    hover:bg-deep-maroon
                    sm:h-13
                    sm:px-7
                    sm:text-lg
                  "
                                >
                                    Book the Hall

                                    <ArrowRight
                                        size={18}
                                        className="
                      transition-transform
                      duration-300
                      group-hover:translate-x-1
                    "
                                    />
                                </Button>

                            </div>

                        </motion.div>

                        {/* =================================================
                VENUE IMAGE / TEMPORARY PLACEHOLDER
                ================================================= */}

                        <motion.div
                            initial={{
                                opacity: 0,
                                y: shouldReduceMotion ? 0 : 20,
                                scale: shouldReduceMotion ? 1 : 0.98,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                            }}
                            transition={{
                                ...entranceTransition,
                                delay: shouldReduceMotion ? 0 : 0.12,
                            }}
                            className="relative w-full"
                        >

                            <div
                                className="
                  relative
                  mx-auto
                  w-full
                  max-w-[760px]
                  rounded-[1.75rem]
                  border
                  border-white/80
                  bg-white/55
                  p-1.5
                  shadow-2xl
                  shadow-maroon/[0.08]
                  backdrop-blur
                  sm:rounded-[2rem]
                  sm:p-2
                "
                            >

                                {/* =================================================
                    TEMPORARY VISUAL

                    This will later be replaced by the actual
                    Sudarshan Convention Hall photograph.
                    ================================================= */}

                                <div
                                    className="
                    relative
                    aspect-[4/3]
                    overflow-hidden
                    rounded-[1.3rem]
                    bg-gradient-to-br
                    from-[#ead8c5]
                    via-[#f8eee4]
                    to-[#c9a88e]
                  "
                                >

                                    {/* Soft light */}
                                    <div
                                        aria-hidden="true"
                                        className="
                      absolute
                      inset-0
                      bg-[radial-gradient(circle_at_68%_22%,rgba(255,255,255,0.85),transparent_31%)]
                    "
                                    />

                                    {/* Glass information panel */}
                                    <div
                                        className="
                      absolute
                      bottom-4
                      left-4
                      right-4
                      rounded-[1.25rem]
                      border
                      border-white/60
                      bg-white/55
                      p-5
                      backdrop-blur-md
                      sm:bottom-7
                      sm:left-7
                      sm:right-7
                      sm:p-6
                    "
                                    >
                                        <p
                                            className="
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-[0.28em]
                        text-maroon
                        sm:text-xs
                      "
                                        >
                                            Celebrate in style
                                        </p>

                                        <p
                                            className="
                        mt-2
                        font-heading
                        text-[clamp(1.8rem,3.2vw,2.7rem)]
                        leading-tight
                        text-deep-maroon
                      "
                                        >
                                            A place for your moments.
                                        </p>
                                    </div>

                                </div>

                            </div>

                        </motion.div>

                    </div>
                </section>

                {/* =====================================================
            VENUE HIGHLIGHTS
            ===================================================== */}

                <section
                    className="
            relative
            z-10
            border-y
            border-maroon/10
            bg-white/30
          "
                >
                    <div
                        className="
              mx-auto
              grid
              w-full
              max-w-[1200px]
              grid-cols-1
              sm:grid-cols-3
            "
                    >

                        {features.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{
                                        opacity: 0,
                                        y: shouldReduceMotion ? 0 : 14,
                                    }}
                                    whileInView={{
                                        opacity: 1,
                                        y: 0,
                                    }}
                                    viewport={{
                                        once: true,
                                        amount: 0.2,
                                    }}
                                    transition={{
                                        duration: shouldReduceMotion ? 0 : 0.5,
                                        delay: shouldReduceMotion
                                            ? 0
                                            : index * 0.08,
                                    }}
                                    className="
                    flex
                    items-center
                    gap-5
                    border-b
                    border-maroon/10
                    px-5
                    py-6
                    last:border-b-0

                    sm:min-h-[170px]
                    sm:flex-col
                    sm:items-start
                    sm:justify-center
                    sm:border-b-0
                    sm:border-r
                    sm:px-8
                    sm:py-9
                    sm:last:border-r-0

                    lg:px-10
                  "
                                >

                                    {/* Icon + number */}
                                    <div
                                        className="
                      flex
                      shrink-0
                      flex-col
                      items-center
                      gap-1
                    "
                                    >

                                        <div
                                            className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-full
                        bg-champagne/10
                      "
                                        >
                                            <Icon
                                                size={20}
                                                strokeWidth={1.5}
                                                className="text-champagne"
                                            />
                                        </div>

                                        <span
                                            className="
                        font-heading
                        text-base
                        text-maroon/35
                      "
                                        >
                      {feature.number}
                    </span>

                                    </div>

                                    {/* Feature content */}
                                    <div className="min-w-0">

                                        <p
                                            className="
                        text-base
                        font-semibold
                        text-deep-maroon
                        sm:text-lg
                      "
                                        >
                                            {feature.title}
                                        </p>

                                        <p
                                            className="
                        mt-2
                        max-w-sm
                        text-sm
                        leading-6
                        text-muted-foreground
                        sm:text-base
                        sm:leading-7
                      "
                                        >
                                            {feature.description}
                                        </p>

                                    </div>

                                </motion.div>
                            );
                        })}

                    </div>
                </section>

                {/* =====================================================
            CONTACT / ENQUIRY SECTION
            ===================================================== */}

                <section
                    className="
            relative
            z-10
            bg-ivory
            px-5
            py-16
            sm:px-8
            sm:py-20
            lg:px-12
            lg:py-24
            xl:px-16
          "
                >

                    <div
                        className="
              mx-auto
              flex
              w-full
              max-w-4xl
              flex-col
              items-center
              text-center
            "
                    >

                        {/* Small gold accent */}
                        <div
                            aria-hidden="true"
                            className="
                mb-6
                h-px
                w-12
                bg-champagne/60
              "
                        />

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
                            Planning an event?
                        </p>

                        <h2
                            className="
                mt-4
                font-heading
                text-[clamp(2.8rem,5.5vw,4.8rem)]
                leading-[0.95]
                text-maroon
              "
                        >
                            Speak with us directly.
                        </h2>

                        <p
                            className="
                mt-5
                max-w-lg
                text-base
                leading-7
                text-muted-foreground
                sm:text-lg
                sm:leading-8
              "
                        >
                            Contact the owner for availability, enquiries
                            and information about booking the hall.
                        </p>

                        {/* Contact actions */}
                        <div
                            className="
                mt-7
                flex
                w-full
                flex-col
                items-center
                gap-3
                sm:mt-8
                sm:w-auto
                sm:flex-row
              "
                        >

                            {/* Temporary phone button */}
                            <Button
                                variant="outline"
                                className="
                  h-13
                  w-full
                  rounded-full
                  border-maroon/15
                  bg-white/60
                  px-8
                  text-base
                  text-maroon
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:bg-white
                  sm:w-auto
                  sm:text-lg
                "
                                onClick={() => {
                                    window.location.href = "tel:+910000000000";
                                }}
                            >
                                <Phone size={18} />
                                Call the Owner
                            </Button>

                            {/* Booking CTA */}
                            <Button
                                onClick={() => navigate("/login")}
                                className="
                  h-13
                  w-full
                  rounded-full
                  bg-maroon
                  px-8
                  text-base
                  text-white
                  shadow-md
                  shadow-maroon/15
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:bg-deep-maroon
                  sm:w-auto
                  sm:text-lg
                "
                            >
                                Check Availability
                                <ArrowRight size={18} />
                            </Button>

                        </div>

                        {/* Venue name */}
                        <p
                            className="
                mt-8
                text-xs
                font-semibold
                uppercase
                tracking-[0.25em]
                text-maroon/40
                sm:text-sm
              "
                        >
                            Sudarshan Convention Hall
                        </p>

                    </div>

                </section>

            </main>
        </PageTransition>
    );
}