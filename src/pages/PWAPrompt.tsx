import React, { useEffect, useState } from "react";
import InstallationSteps from "./InstallationSteps";
import saveToDeviceIcon from "../assets/saveToDeviceIcon.svg";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const PWAPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  const [showInstallSteps, setShowInstallSteps] = useState(false);

  const [isPromptReady, setIsPromptReady] = useState(false);
  useEffect(() => {
    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsPromptReady(true);
    };
    if (deferredPrompt) {
      setIsPromptReady(true);
    }

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);

    // Check if already installed
    const checkInstalled = () => {
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone;

      setIsStandalone(isStandalone);
    };

    checkInstalled();
    window
      .matchMedia("(display-mode: standalone)")
      .addEventListener("change", checkInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window
        .matchMedia("(display-mode: standalone)")
        .removeEventListener("change", checkInstalled);
    };
  }, [deferredPrompt]);
  const addToHomeScreen = async () => {
    try {
      if (
        "standalone" in window.navigator &&
        (window.navigator as any).standalone === false
      ) {
        // iOS specific

        showIOSInstructions();
      } else if (deferredPrompt) {
        // Use native prompt if available

        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.warn("Installation outcome:", outcome);
        setDeferredPrompt(null);
        setIsPromptReady(false);
      } else {
        // Manual installation for other browsers
        const promptEvent = new Event("beforeinstallprompt");
        window.dispatchEvent(promptEvent);

        // If still no prompt available, show manual instructions
        if (!isPromptReady) {
          console.log(
            "No installation prompt available, showing manual instructions"
          );
          //showManualInstructions();
        }
        const manifestLink = document.querySelector('link[rel="manifest"]');
        if (!manifestLink) {
          throw new Error("No manifest found");
        }

        // Force manifest download and installation
        const manifestUrl = manifestLink.getAttribute("href");
        if (manifestUrl) {
          const response = await fetch(manifestUrl);
          const manifest = await response.json();

          // Create a temporary link to trigger installation
          const a = document.createElement("a");
          a.href = manifest.start_url || "/";
          a.setAttribute("rel", "noopener");
          a.click();
        }

        //showManualInstructions();
      }
    } catch (error) {
      console.error("Installation error:", error);
      showManualInstructions();
    }
  };

  const showIOSInstructions = () => {
    setShowInstallSteps(true);
  };

  const showManualInstructions = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    const instructions = userAgent.includes("chrome")
      ? '1. Click the menu (⋮)\n2. Click "Install App"'
      : userAgent.includes("firefox")
      ? '1. Click the menu (≡)\n2. Click "Install App"'
      : '1. Open browser menu\n2. Select "Add to Home Screen"';

    alert(`To install the app:\n${instructions}`);
  };

  if (isStandalone) {
    return null;
  }
  return (
    <>
      <div className="fixed left-1/2 transform -translate-x-1/2 top-12 z-50 w-[95%] max-w-lg animate-fadeIn mt-1 h-24">
        <div className="bg-[#d7e5e3] shadow-md rounded-lg pt-1 pb-1 px-3 flex items-center justify-between w-full">
          <div className="flex-shrink-0 flex flex-col items-start">
            {" "}
            {/* Added items-start */}
            <p className="text-[10px] font-medium text-gray-900 text-left">
              Add Send Later to your home screen
            </p>
            <p className="text-[10px] text-gray-900 font-medium text-left">
              Access the app anytime, anywhere!
            </p>
            <button
              onClick={addToHomeScreen}
              className="mt-1 bg-[#017561] text-white px-2 py-1 rounded-full text-sm font-medium hover:bg-[#015c4d] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#017561] cursor-pointer"
              type="button"
            >
              Save to Device
            </button>
          </div>
          <img
            src={saveToDeviceIcon}
            alt="Save to device"
            className="w-10 h-10"
          />
        </div>
      </div>
      {showInstallSteps && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-[9999] h-[100vh] w-[100vw]"
            onClick={() => setShowInstallSteps(false)}
          />
          <InstallationSteps onClose={() => setShowInstallSteps(false)} />
        </>
      )}
    </>
  );
};

export default PWAPrompt;
