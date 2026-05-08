import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "./WhatsAppFloat";
import { LoadingScreen } from "./LoadingScreen";
import { ReactNode, useEffect, useState } from "react";

export const Layout = ({ children }: { children: ReactNode }) => {
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window === "undefined") return false;
    return !sessionStorage.getItem("app_loaded");
  });

  useEffect(() => {
    if (showLoader) {
      sessionStorage.setItem("app_loaded", "1");
    }
  }, [showLoader]);

  return (
    <div className="min-h-screen flex flex-col">
      {showLoader && <LoadingScreen />}
      <Header />
      <main className="flex-1 pb-24 sm:pb-0">{children}</main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};
