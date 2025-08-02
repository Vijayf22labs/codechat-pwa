import dayjs from "dayjs";

// Input validation and transformation utilities
export const handleCountryCodeChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  setCountryCode: (value: string) => void
) => {
  const value = e.target.value;
  if (/^[+\d\s]*$/.test(value)) {
    // Remove spaces for saving
    const cleanedValue = value.replace(/\s+/g, "");

    // Allow saving empty or just plus sign too for editing ease
    if (cleanedValue === "" || cleanedValue === "+") {
      setCountryCode(cleanedValue);
    } else if (/\d/.test(cleanedValue)) {
      setCountryCode(cleanedValue);
    }
  }
};
export const handleContactChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  contact: { name: string; tel: string } | null,
  setContact: (contact: { name: string; tel: string } | null) => void
) => {
  const value = e.target.value;
  if (/^[+\d\s-]*$/.test(value)) {
    const cleanedValue = value.replace(/[\s-]+/g, "");
    setContact({
      ...contact,
      tel: cleanedValue,
      name: contact?.name || "",
    });
  }
};

export const convertToCustomFormat = (
  date: string,
  time: string
): string | null => {
  if (date && time) {
    const combinedDateTime = dayjs(`${date}T${time}:00`).toDate().toString();
    return combinedDateTime;
  }
  return null;
};

export const getInitialTime = (): string => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 5);
  return now.toTimeString().split(":").slice(0, 2).join(":");
};

export const getMobileOS = () => {
  const userAgent = navigator.userAgent || navigator.vendor;
  if (/android/i.test(userAgent)) {
    return "android";
  }
  if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
    return "ios";
  }
  return "unknown";
};
