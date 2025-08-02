import { memo } from "react";
interface MessageTabsProps {
  isPWAInstalled: boolean;
  activeTab: "scheduled" | "history";
  onTabChange: (tab: "scheduled" | "history") => void;
  scheduledMessageCount: number;
  setInitialLoading: (loading: boolean) => void;
}

const MessageTabs = memo(
  ({
    isPWAInstalled,
    activeTab,
    onTabChange,
    scheduledMessageCount,
    setInitialLoading,
  }: MessageTabsProps) => {
    const handleTabClick = (tab: "scheduled" | "history") => {
      setInitialLoading(true);
      onTabChange(tab);
    };

    return (
      <div
        className="w-full bg-white fixed  left-1/2 -translate-x-1/2 max-w-full sm:max-w-[600px] px-4 border-b-2 border-[#E0E0E0] z-50 "
        style={{ top: !isPWAInstalled ? "124px" : "48px" }}
      >
        <h5 className=" mb-3 text-left text-base font-bold text-black">
          Manage your messages
        </h5>
        <div className="flex flex-wrap gap-4 sm:gap-[42px] mb-4 relative">
          <button
            onClick={() => {
              setInitialLoading(true);
              handleTabClick("scheduled");
            }}
            className={`relative text-sm sm:text-base leading-4 pb-1 -mb-[18px] ${
              activeTab === "scheduled"
                ? "font-bold text-[#017561] border-b-2 border-[#017561]"
                : "text-gray-600"
            }`}
          >
            Scheduled Messages
            {scheduledMessageCount > 0 && (
              <span className="bg-[#017561] ml-1 text-xs sm:text-sm rounded-full px-2 py-0.5 text-white">
                {scheduledMessageCount}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              setInitialLoading(true);
              handleTabClick("history");
            }}
            className={`relative text-sm sm:text-base leading-4 pb-1 -mb-[18px] ${
              activeTab === "history"
                ? "font-bold text-[#017561] border-b-2 border-[#017561]"
                : "text-gray-600"
            }`}
          >
            Sent Messages
          </button>
        </div>
      </div>
    );
  }
);
export default MessageTabs;
