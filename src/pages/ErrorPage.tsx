import React from "react";
import errorPage from "../assets/errorPage.svg";

interface ErrorPageProps {
  error?: Error;
}

const ErrorPage: React.FC<ErrorPageProps> = () => {
  const isIOS =
    typeof window !== "undefined" && (window.navigator as any).standalone;

  const handleIOSLogin = () => {
    window.location.href = "/otp";
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="max-w-md w-full bg-white p-6 text-center">
        <img src={errorPage} alt="error" className="mx-auto" />
        <div className="p-4 rounded-md mb-4 space-y-10">
          <p className="text-base break-words">
            Send Later extension appears to be disconnected from your web
            browser. Please scan the QR code from the extension to continue
            using from your mobile.
          </p>
          {!isIOS ? (
            <p className="text-base break-words mb-4">
              If you are already logged in to the extension. Please scan the qr
              code again from the your phone.
            </p>
          ) : (
            <>
              <p className="text-base break-words mb-4">
                If you are already logged in to the extension.Please log again
                in this mobile to continue using the app.
              </p>
              <button
                onClick={handleIOSLogin}
                className="bg-[#017561] text-white rounded-full px-6 py-2 font-bold hover:bg-[#015c4d] transition-colors"
                type="button"
              >
                Go to Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
