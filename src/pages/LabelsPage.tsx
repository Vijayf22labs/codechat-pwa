import { useNavigate } from "react-router-dom";
import BackButton from "../components/BackButton";
import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import {
  handleCountryCodeChange,
  handleContactChange,
} from "../utils/formUtils";
import PageTemplate from "./PageTemplate";
import { getTag, fetchData } from "../api/apiConfig"; // Adjust the import path as needed
import { MESSAGE_ENDPOINTS } from "../api/apiUrls";
import crossIcon from "../assets/crossIcon.svg";
import addressBook from "../assets/addressBook.svg";
interface TagPayload {
  tags: string[];
  user_name: string;
  mobile_number: string;
  addedAt: number;
}
type ContactNavigator = Navigator & {
  contacts?: {
    select: (
      props: string[],
      options: { multiple: boolean }
    ) => Promise<{ name: string[]; tel: string[] }[]>;
  };
};
const LabelsPage = () => {
  const navigate = useNavigate();
  const baseClass =
    "block text-black font-normal text-base leading-5 tracking-[0.5px] text-left mb-1";
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(10);
  const [isContactSelected, setIsContactSelected] = useState<boolean>(false);
  const [contactName, setContactName] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [newLabelName, setNewLabelName] = useState("");
  const [contact, setContact] = useState<{ name: string; tel: string } | null>(
    null
  );
  const [countryCode, setCountryCode] = useState<string>("91");
  const [loading, setLoading] = useState(false);

  const [validationError, setValidationError] = useState<{
    contact?: string;
    labels?: string;
  }>({});

  const filteredLabels = useMemo(
    () =>
      labels.filter((label) =>
        label.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [labels, searchTerm]
  );

  const visibleLabels = filteredLabels.slice(0, visibleCount);
  const hasMore = filteredLabels.length > visibleCount;
  const handleChooseContact = async () => {
    if (
      !(
        "contacts" in navigator &&
        "select" in (navigator as ContactNavigator).contacts!
      )
    ) {
      alert("Contact Picker API is not supported on this device.");
      return;
    }
    try {
      const props = ["name", "tel"];
      const contacts = await (navigator as ContactNavigator).contacts!.select(
        props,
        {
          multiple: false,
        }
      );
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
  const handleSearch = (searchInput: string) => {
    setSearchTerm(searchInput);
  };

  const onCountryCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCountryCodeChange(e, setCountryCode);
  };

  const onContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleContactChange(e, contact, setContact);
  };
  const handleClearContact = () => {
    setContact(null);
  };
  const handleLabelSelect = (label: string) => {
    if (selectedLabels.includes(label)) {
      setSelectedLabels(selectedLabels.filter((l) => l !== label));
    } else {
      setSelectedLabels([...selectedLabels, label]);
    }
  };
  const handleSubmit = async () => {
    const cleanedTel = contact?.tel?.replace(/[\s-]+/g, "") || "";
    if (!contact || cleanedTel === "") {
      setValidationError({ contact: "Contact is required" });
      setTimeout(() => setValidationError({}), 3000);
      return;
    }
    const allLabels = [...selectedLabels];
    if (newLabelName.trim()) {
      allLabels.push(newLabelName.trim());
    }

    // Validate if at least one label is selected
    if (allLabels.length === 0) {
      setValidationError({
        ...validationError,
        labels: "Please select/create a label",
      });
      setTimeout(() => setValidationError({}), 3000);
      return;
    }
    try {
      setLoading(true);
      const endpoint = MESSAGE_ENDPOINTS.ADD_USER_TO_LABEL;
      const payload: TagPayload = {
        tags: allLabels, // Assuming newLabelName is the label name
        user_name:
          contact?.name || contactName || `${countryCode}${contact?.tel || ""}`, // Assuming contact?.name is the user's name
        mobile_number:
          (isContactSelected
            ? contact?.tel || ""
            : `${countryCode}${contact?.tel || ""}`) + "@c.us", // Assuming cleanedTel is the cleaned phone number
        addedAt: Date.now(),
      };

      const instanceName = localStorage.getItem("instanceName");
      const fetchDataOptions = {
        method: "PUT",
        headers: {
          id: `${instanceName}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      };

      const response = await fetchData(endpoint, fetchDataOptions, 100000);
      if (response.success) {
        setNewLabelName("");
        // setNewLabelPhone('');
        setContactName("");
        setLoading(false);
        await toast.promise(
          new Promise((resolve) => setTimeout(resolve, 3000)), // 2 seconds delay
          {
            loading: "Adding contact...",
            success: "Contact added successfully!",
            error: "Error adding contact",
          }
        );
        navigate("/messages");
      }
    } catch (error) {
      console.error(`Error:`, error);
      setLoading(false);
    }
  };
  useEffect(() => {
    const fetchLabels = async () => {
      try {
        const response = await getTag();

        if (response) {
          const labelNames = response.map(
            (label: { name: string }) => label.name
          );
          setLabels(labelNames);
        }
      } catch (error) {
        console.error("Error fetching labels:", error);
      }
    };

    fetchLabels();
  }, []);
  return (
    <PageTemplate>
      <BackButton />
      <div className="w-screen h-[4px] bg-gray-100 shadow-inner shadow-gray-200"></div>
      <div className="px-4 sm:px-5">
        <div className="flex items-center gap-x-2 mb-2 mt-2">
          <h2 className="text-xl font-bold">Labels</h2>
        </div>

        {/* Search and Create sections from LabelPopup */}
        <div className="mb-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search a label"
            className="w-full p-2 border rounded-lg border-[#d7e5e3]"
          />
        </div>
        {/* Horizontal labels display */}
        <div className="flex flex-wrap gap-2 mb-4">
          {visibleLabels.map((label, index) => (
            <div
              key={index}
              className="flex items-center gap-2 mb-2 bg-[#D7E5E3] rounded-xl p-1 px-2"
              onClick={() => handleLabelSelect(label)}
            >
              <button
                className={`w-4 h-4 rounded-full border ${
                  selectedLabels.includes(label)
                    ? "border-green-700 text-green-700"
                    : "border-green-500"
                } flex items-center justify-center text-xs`}
              >
                {selectedLabels.includes(label) && "✓"}
              </button>
              <span className="text-sm">{label}</span>
            </div>
          ))}
          {hasMore && (
            <button
              onClick={() => setVisibleCount(visibleCount + 10)}
              className="px-3 py-1 text-green-500 text-sm"
            >
              Show more
            </button>
          )}
        </div>
        <div className="mb-4">
          <h4 className="text-md font-semibold mb-2">Create New Label</h4>
          <div className="space-y-2">
            <input
              type="text"
              value={newLabelName}
              onChange={(e) => setNewLabelName(e.target.value)}
              placeholder="Label name"
              className="w-full p-2 border rounded-lg border-[#d7e5e3]"
            />
            {validationError.labels && (
              <p
                role="alert"
                aria-live="assertive"
                className="text-red-500 text-xs mt-0.25 transition-opacity duration-300 text-left"
              >
                {validationError.labels}
              </p>
            )}

            <div>
              <label htmlFor="contactPicker" className={baseClass}>
                {isIOS ? "Enter contact number" : "Choose contact"}
              </label>

              <div
                className={`relative w-full flex items-center border-2 rounded-md ${
                  validationError.contact
                    ? "border-red-500"
                    : "border-[#d7e5e3]"
                } `}
              >
                {!isContactSelected && (
                  <div className="flex items-center space-x-0">
                    <div className="p-2 pr-0 text-black border-0">+</div>
                    <input
                      type="text"
                      value={countryCode}
                      onChange={onCountryCodeChange}
                      className="py-2 px-0 text-black border-0 outline-none border-[#d7e5e3]"
                      style={{
                        width: `${Math.max(2, countryCode.length) + 1}ch`,
                      }}
                      placeholder="91"
                      maxLength={4}
                    />
                  </div>
                )}

                <input
                  type={isContactSelected ? "text" : "tel"}
                  value={contact?.name || contact?.tel || ""}
                  onChange={onContactChange}
                  className={`py-2 pr-10 w-full text-black border-0 border-[#d7e5e3]${
                    isContactSelected ? "pl-2" : "pl-1"
                  }`}
                  placeholder="1234567890"
                />

                {!isIOS && (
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
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Contact name (optional)"
                className="w-full p-2 border rounded-lg mt-2 border-[#d7e5e3]"
              />
            </div>
            <button
              onClick={() => {
                handleSubmit();
              }}
              className="bg-[#017561] text-white rounded-3xl w-full md:w-[60%]  xl:w-[40%] min-h-[44px] text-base font-bold px-4 py-2 flex items-center justify-center gap-2 border-none cursor-pointer focus:ring-2 focus:ring-[#017561] focus:outline-none transition-opacity duration-300"
            >
              {loading ? "Creating..." : " Create a label"}
            </button>
          </div>
        </div>

        <div className="max-h-60 overflow-y-auto"></div>
      </div>
    </PageTemplate>
  );
};

export default LabelsPage;
