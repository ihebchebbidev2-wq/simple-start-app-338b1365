import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";

export const LoadingScreen = () => {
  const [hidden, setHidden] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 1400);
    const hideTimer = setTimeout(() => setHidden(true), 1900);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-background transition-opacity duration-500 ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={fadeOut}
    >
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--pedestal))_0%,hsl(var(--background))_70%)]" />

      <div className="relative flex flex-col items-center gap-8">
        {/* Logo with pulse ring */}
        <div className="relative flex items-center justify-center">
          <span className="absolute inline-flex h-40 w-40 rounded-full bg-foreground/5 animate-ping" />
          <span
            className="absolute inline-flex h-32 w-32 rounded-full bg-foreground/10 animate-ping"
            style={{ animationDelay: "0.3s" }}
          />
          <div className="relative animate-fade-in">
            <img
              src={logo}
              alt="HamaElectroSat"
              width={220}
              height={80}
              className="h-20 sm:h-24 w-auto object-contain drop-shadow-sm"
            />
          </div>
        </div>

        {/* Elegant loading bar */}
        <div className="relative h-[2px] w-48 overflow-hidden rounded-full bg-foreground/10">
          <div className="absolute inset-y-0 left-0 w-1/3 bg-foreground rounded-full animate-loading-slide" />
        </div>
      </div>

      <style>{`
        @keyframes loading-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        .animate-loading-slide {
          animation: loading-slide 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
};
