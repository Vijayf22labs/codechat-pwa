import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import addressBook from "../assets/addressBook.svg";
import calendarIcon from "../assets/calendar.svg";
import crossIcon from "../assets/crossIcon.svg";
import timeIcon from "../assets/timeIcon.svg";
import paperclip from "../assets/paperclip.svg";
import { fetchData } from "../api/apiConfig";
import {
  handleCountryCodeChange,
  handleContactChange,
  convertToCustomFormat,
  getInitialTime,
} from "../utils/formUtils";
import { MESSAGE_ENDPOINTS } from "../api/apiUrls";

interface MessageFormProps {
  mode: "schedule" | "reschedule";
  initialData?: {
    message: string;
    scheduledTime?: string;
    receiver?: string;
    receiverName?: string;
    fileName?: string;
    media?: string;
    msgId?: string;
  };
}

const MessageForm: React.FC<MessageFormProps> = ({ mode, initialData }) => {
  type ContactNavigator = Navigator & {
    contacts?: {
      select: (props: string[], options: { multiple: boolean }) => Promise<{ name: string[]; tel: string[] }[]>;
    };
  };
  const navigate = useNavigate();
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  const [validationError, setValidationError] = useState<{
    contact?: string;
    message?: string;
    dateTime?: string;
  }>({});

  const [message, setMessage] = useState<string>(initialData?.message || "");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(() => {
    if (initialData?.scheduledTime) {
      return new Date(initialData.scheduledTime).toISOString().split("T")[0];
    }
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [time, setTime] = useState(() => {
    if (initialData?.scheduledTime) {
      return new Date(initialData.scheduledTime)
        .toTimeString()
        .split(":")
        .slice(0, 2)
        .join(":");
    }
    return getInitialTime();
  });
  const [contact, setContact] = useState<{ name: string; tel: string } | null>(
    initialData?.receiverName
      ? {
          name: initialData.receiverName,
          tel: initialData.receiver || "",
        }
      : initialData?.receiver
      ? {
          name: "",
          tel: initialData.receiver,
        }
      : null
  );
  const [countryCode, setCountryCode] = useState<string>("91");
  const [fileName, setFileName] = useState<string | null>(
    initialData?.fileName || null
  );
  const [isContactSelected, setIsContactSelected] = useState<boolean>(
    !!initialData?.receiverName || !!initialData?.receiver
  );
  const [mediaStatus, setMediaStatus] = useState<string>("unchanged");
  const baseClass =
    "block text-black font-normal text-base leading-5 tracking-[0.5px] text-left mb-1";
  const dateTimeClass = `p-2 w-full min-w-[95%] border-2  bg-white rounded-md text-black ${
    validationError.dateTime ? "border-red-300" : "border-[#d7e5e3]"
  }`;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const newFile = event.target.files[0];
      setFile(newFile);
      setFileName(newFile.name);
      if (mode === "reschedule") {
        if (!initialData?.media) {
          setMediaStatus("added");
        } else if (newFile.name !== initialData.fileName) {
          setMediaStatus("updated");
        }
      }
    }
  };

  const handleRemoveFile = (event: React.MouseEvent<HTMLImageElement>) => {
    event.stopPropagation();
    event.preventDefault();
    setFile(null);
    setFileName(null);
    if (mode === "reschedule" && initialData?.media) {
      setMediaStatus("deleted");
    }
    const fileInput = document.getElementById(
      "attachMediaContainer"
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleChooseContact = async () => {
    
    if (!("contacts" in navigator && "select" in (navigator as ContactNavigator).contacts!)) {
      alert("Contact Picker API is not supported on this device.");
      return;
    }
    try {
      const props = ["name", "tel"];
      const contacts = await (navigator as ContactNavigator).contacts!.select(props, {
        multiple: false,
      });
      if (contacts.length > 0) {
        const selectedContact = contacts[0];
        setContact({
          name: selectedContact.name[0],
          tel: selectedContact.tel[0].replace(/^\+/, ""),
        });
        setIsContactSelected(true);
      }
    } catch (error) {
      alert("Error selecting contact: " + error);
      return;
    }
  };

  const handleClearContact = () => {
    setContact(null);
    setIsContactSelected(false);
  };

  const onCountryCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCountryCodeChange(e, setCountryCode);
  };

  const onContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleContactChange(e, contact, setContact);
  };

  const handleSubmit = async () => {
    const scheduledTime = convertToCustomFormat(date, time);
    const now = new Date();
    const selectedDateTime = new Date(`${date}T${time}:00`);

    const errors: Record<string, string> = {};
    const cleanedTel = contact?.tel?.replace(/[\s-]+/g, "") || "";

    if (!contact || cleanedTel === "") {
      errors.contact = "Please select a contact.";
    }

    if (selectedDateTime <= now) {
      errors.dateTime = "Please select a future date and time.";
    }

    if (message.trim() === "" && !file) {
      errors.message = "Either a message or media is required.";
    }

    if (Object.keys(errors).length > 0) {
      setValidationError(errors);
      setTimeout(() => setValidationError({}), 3000);
      return;
    }

    setValidationError({});

    const formData = new FormData();
    formData.append("message", message);

    formData.append(
      "receiver",
      mode === "reschedule"
        ? initialData?.receiver || ""
        : isContactSelected
        ? contact?.tel || ""
        : `${countryCode}${contact?.tel || ""}`
    );
    formData.append("scheduled_at", scheduledTime || "");
    formData.append("receiver_name", contact?.name || "");

    if (file) {
      let mediaType;
      if (
        file.type.startsWith("application/pdf") ||
        file.type === "image/svg+xml"
      ) {
        mediaType = "document";
      } else if (
        file.type.startsWith("image/") ||
        file.type.startsWith("video/")
      ) {
        mediaType = file.type.split("/")[0];
      }
      formData.append("file_name", file.name);
      formData.append("media", file);
      if (mediaType) {
        formData.append("media_type", mediaType);
      }
    }

    if (mode === "reschedule") {
      formData.append("media_status", mediaStatus);
    }

    try {
      setLoading(true);
      const endpoint =
        mode === "reschedule"
          ? MESSAGE_ENDPOINTS.RESCHEDULE_MESSAGE(initialData?.msgId || "")
          : MESSAGE_ENDPOINTS.SCHEDULE_MESSAGE;

      const fetchDataOptions = {
        method: mode === "reschedule" ? "PUT" : "POST",

        body: formData,
      };

      const response = await fetchData(endpoint, fetchDataOptions, 100000);
      if (response.success) {
        navigate("/messages");
      }
    } catch (error) {
      console.error(`Error ${mode}ing message:`, error);
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 pb-12 md:pb-24">
      <h5 className="mb-2.5 text-left text-base font-bold text-black">
        {mode === "reschedule" ? "Reschedule" : "Schedule"} your message
      </h5>
      <div className="flex flex-col space-y-4 py-2 max-w-full box-border mx-auto">
        <div>
          <label htmlFor="contactPicker" className={baseClass}>
            {isIOS
              ? "Enter contact number"
              : mode === "reschedule"
              ? "Contact"
              : "Choose contact"}
          </label>

          <div
            className={`relative w-full flex items-center border-2 rounded-md ${
              validationError.contact ? "border-red-500" : "border-[#d7e5e3]"
            } ${mode === "reschedule" ? "bg-gray-100" : ""}`}
          >
            {!isContactSelected && (
              <div className="flex items-center space-x-0">
                <div className="p-2 pr-0 text-black border-0">+</div>
                <input
                  type="text"
                  value={countryCode}
                  onChange={onCountryCodeChange}
                  className="py-2 px-0 text-black border-0 outline-none"
                  style={{ width: `${Math.max(2, countryCode.length) + 1}ch` }}
                  placeholder="91"
                  maxLength={4}
                  disabled={mode === "reschedule"}
                />
              </div>
            )}
            <input
              type={isContactSelected ? "text" : "tel"}
              value={contact?.name || contact?.tel || ""}
              onChange={onContactChange}
              className={`py-2 pr-10 w-full text-black border-0 ${
                isContactSelected ? "pl-2" : "pl-0"
              }`}
              placeholder="1234567890"
              disabled={mode === "reschedule"}
            />

            {!isIOS && mode === "schedule" && (
              <>
                {isContactSelected ? (
                  <img
                    src={crossIcon}
                    alt="Clear Contact"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                    onClick={handleClearContact}
                  />
                ) : (
                  <img
                    src={addressBook}
                    alt="Address Book"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                    onClick={handleChooseContact}
                  />
                )}
              </>
            )}
          </div>

          {validationError.contact && (
            <p
              role="alert"
              aria-live="assertive"
              className="text-red-500 text-xs mt-0.25 transition-opacity duration-300 text-left"
            >
              {validationError.contact}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="datePicker" className={baseClass}>
            Select a date
          </label>
          <div className="relative">
            <input
              type="date"
              id="datePicker"
              className={`${dateTimeClass} pr-10`}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <img
              src={calendarIcon}
              alt="Calendar"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
            />
          </div>
        </div>
        <div>
          <label htmlFor="timePicker" className={baseClass}>
            Select a time
          </label>
          <div className="relative">
            <input
              type="time"
              id="timePicker"
              className={`${dateTimeClass} pr-10`}
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            <img
              src={timeIcon}
              alt="Time"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
            />
          </div>
          {validationError.dateTime && (
            <p
              role="alert"
              aria-live="assertive"
              className="text-red-500 text-xs mt-0.25 transition-opacity duration-300 text-left"
            >
              {validationError.dateTime}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="messageTextArea" className={baseClass}>
            Message
          </label>
          <textarea
            id="messageTextArea"
            placeholder="Enter your message"
            rows={3}
            value={message}
            className={`p-2 w-full border-2  rounded-md  transition-all duration-200  text-black ${
              validationError.message ? "border-red-300" : "border-[#d7e5e3]"
            }`}
            onChange={(e) => setMessage(e.target.value)}
          />
          {validationError.message && (
            <p
              role="alert"
              aria-live="assertive"
              className="text-red-500 text-xs mt-0.25 transition-opacity duration-300 text-left"
            >
              {validationError.message}
            </p>
          )}
        </div>
        <div className="relative w-full">
          <label htmlFor="attachMediaContainer" className={baseClass}>
            Media
          </label>
          <div className="relative">
            <input
              type="file"
              id="attachMediaContainer"
              onChange={handleFileChange}
              className={`p-2 w-full h-12 border-2 border-[#d7e5e3] rounded-md pr-10  opacity-0 absolute z-10 ${
                file || fileName ? "pointer-events-none" : ""
              }`}
            />
            <div className="flex items-center justify-between px-2 border-2 border-[#d7e5e3] rounded-md bg-white h-12 pointer-events-auto">
              <span className="text-gray-500">
                {fileName || "Attach Media"}
              </span>
              {fileName ? (
                <img
                  src={crossIcon}
                  alt="Remove"
                  className="w-5 h-5 cursor-pointer"
                  onClick={handleRemoveFile}
                />
              ) : (
                <img
                  src={paperclip}
                  alt="Attach"
                  className="w-5 h-5 cursor-pointer"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-1 left-0 w-full bg-white p-4 sm:p-6 pb-[env(safe-area-inset-bottom)] flex justify-center items-center gap-4 transition-opacity duration-300">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-[#017561] text-white rounded-3xl w-full md:w-[60%]  xl:w-[40%] min-h-[44px] text-base font-bold px-4 py-2 flex items-center justify-center gap-2 border-none cursor-pointer focus:ring-2 focus:ring-[#017561] focus:outline-none transition-opacity duration-300"
        >
          {loading
            ? mode === "reschedule"
              ? "Rescheduling..."
              : "Scheduling..."
            : mode === "reschedule"
            ? "Reschedule"
            : "Schedule"}
        </button>
      </div>
    </div>
  );
};

export default MessageForm;
