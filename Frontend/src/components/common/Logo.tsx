interface LogoProps {
    light?: boolean;
}

export function Logo({ light = false }: LogoProps) {
    return (
        <div
            className={`flex flex-col leading-none ${
                light ? "text-white" : "text-maroon"
            }`}
        >
      <span className="font-heading text-2xl font-semibold tracking-[0.08em]">
        SUDARSHAN
      </span>

            <span
                className={`mt-1 text-[7px] font-semibold tracking-[0.35em] ${
                    light ? "text-white/70" : "text-deep-maroon/70"
                }`}
            >
        CONVENTION HALL
      </span>
        </div>
    );
}