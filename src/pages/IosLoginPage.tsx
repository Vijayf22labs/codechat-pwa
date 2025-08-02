import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageTemplate from "./PageTemplate";
import Header from "../components/Header";
import ioslogincode from "../assets/iOSPWALogin.png";
import OTPInput from "./OtpInput";
import { handleCountryCodeChange, getMobileOS } from "../utils/formUtils";
import { MESSAGE_ENDPOINTS } from "../api/apiUrls";

const IosLoginPage = () => {
  const [mobileNumber, setMobileNumber] = useState<string>("");
  const [countryCode, setCountryCode] = useState<string>("91");
  const [otpValue, setOtpValue] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMobileNumber(e.target.value);
  };

  const handleSave = async () => {
    try {
      setError("");
      setIsLoading(true);

      const fullPhoneNumber = `${countryCode}${mobileNumber}`;

      try {
        const response = await fetch(MESSAGE_ENDPOINTS.VERIFY_USER, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",

            "X-SOURCE": "pwa",
            "X-MOBILE-OS": getMobileOS(), // Add OS header
          },
          body: JSON.stringify({
            mobile_number: fullPhoneNumber,
            otp: otpValue,
          }),
        });

        const data = await response.json();

        if (data.success) {
          localStorage.setItem("instanceName", data.responseObject.instance);
          navigate("/messages");
          return;
        }

        if (!response.ok || !data.success) {
          setError(data.message || "Verification failed");
          return;
        }
      } catch (error: any) {
        console.error("API error:", error);
        setError(error?.message || "Something went wrong. Please try again.");
      }
    } catch (error: any) {
      console.error("Unexpected error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onCountryCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCountryCodeChange(e, setCountryCode);
  };
  const handleOTPComplete = (otp: string) => {
    setOtpValue(otp);
  };
  return (
    <PageTemplate>
      <div className="flex flex-col h-full">
        <Header />

        <p className="text-left px-3 mt-14 mb-2">Enter your mobile number</p>

        <div className="relative w-[95%] flex items-center mx-auto border-2 rounded-md px-4 border-[#d7e5e3]">
          <span className="p-2 pr-0 text-black">+</span>
          <input
            type="text"
            value={countryCode}
            onChange={onCountryCodeChange}
            className="py-2 px-0 text-black border-0 outline-none"
            style={{ width: `${Math.max(2, countryCode.length) + 1}ch` }}
            placeholder="91"
            maxLength={3}
          />
          <input
            type="number"
            value={mobileNumber}
            onChange={handleInputChange}
            className="rounded-xl h-14 w-full p-2 text-black"
            placeholder="12345-67890"
          />
        </div>

        <p className="text-left px-3 mb-4 text-sm mt-1">
          For security reasons!!
        </p>
        <label htmlFor="contactPicker" className="text-left px-3 mb-2">
          Enter your 4 digit code
        </label>

        <OTPInput length={4} onComplete={handleOTPComplete} />
        {error && (
          <p className="text-red-500 text-sm text-center  px-3">{error}</p>
        )}
        <p className="my-3 px-3 text-left">You can get your code here!</p>
        <img src={ioslogincode} alt="ios login code" className="mb-2 px-2" />

        <button
          onClick={handleSave}
          disabled={isLoading}
          className={`bg-[#017561] text-white rounded-3xl px-4 py-2 w-[50%] fixed bottom-4 left-1/2 transform -translate-x-1/2 ${
            isLoading ? "opacity-50" : ""
          }`}
        >
          {isLoading ? "Verifying..." : "Submit"}
        </button>
      </div>
    </PageTemplate>
  );
};

export default IosLoginPage;
