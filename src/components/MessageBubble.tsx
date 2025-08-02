import React, { useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import timer from "../assets/timer.svg";
import paperPlaneRight from "../assets/paperPlaneRight.svg";
import pencilSimple from "../assets/pencilSimple.svg";
import trashSimple from "../assets/trashSimple.svg";
import paperclip from "../assets/paperclip.svg";
import checkCircle from "../assets/checkCircle.svg";
import warningCircle from "../assets/warningCircle.svg";

interface IProps {
  message: string;
  date: string;
  id: string;
  receiver: string;
  receiverName: string;
  status: "pending" | "success" | "failed";
  dltMsg: (id: string, ref: React.RefObject<HTMLButtonElement>) => void;
  sendMsgNow?: (id: string) => void;
  fileName: string;
  media: string;
}

const MessageBubble: React.FC<IProps> = ({
  message,
  date,
  id,
  status,
  dltMsg,
  sendMsgNow,
  receiver,
  receiverName,
  media,
  fileName,
}) => {
  const navigate = useNavigate();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  const toggleReadMore = () => {
    setIsExpanded(!isExpanded);
  };

  const displayMessage = useMemo(() => {
    if (message.length <= 30) return message;
    if (!isExpanded) {
      return (
        <>
          {message.slice(0, 30)}...{" "}
          <span
            className="text-[#017561] font-bold cursor-pointer"
            role="button"
            tabIndex={0}
            onClick={toggleReadMore}
            onKeyPress={(e) =>
              (e.key === "Enter" || e.key === " ") && toggleReadMore()
            }
          >
            Read more
          </span>
        </>
      );
    }
    return (
      <>
        {message}{" "}
        <span
          className="text-[#017561] font-bold cursor-pointer"
          role="button"
          tabIndex={0}
          onClick={toggleReadMore}
          onKeyPress={(e) =>
            (e.key === "Enter" || e.key === " ") && toggleReadMore()
          }
        >
          Read less
        </span>
      </>
    );
  }, [message, isExpanded]);

  const getFormattedDate = useMemo(() => {
    const originalDate = new Date(date);
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    }).format(originalDate);
  }, [date]);

  const formatReceiver = useMemo(() => {
    if (receiverName?.includes("@")) {
      return receiverName.split("@")[0];
    }
    return receiverName ? receiverName : receiver.split("@")[0];
  }, [receiver, receiverName]);

  const openMediaLink = () => {
    window.open(media, "_blank");
  };

  const handleLocalDelete = (id: string) => {
    setIsDeleted(false);
    setShowConfirmation(false);
    dltMsg(id, deleteButtonRef);
  };

  const handleReschedule = (id: string) => {
    const data = {
      msgId: id,
      instanceStatus: "ONLINE",
      message,
      scheduledTime: date,
      receiver,
      receiverName,
      fileName,
      media,
      msgStatus: status,
    };
    localStorage.setItem("rescheduleData", JSON.stringify(data));
    navigate("/reschedule");
  };

  return (
    <>
      {!isDeleted && !showConfirmation && (
        <div className="bg-white text-black text-sm pb-2 pt-4 rounded-md mb-2 relative w-full max-w-full sm:max-w-[540px] mx-auto overflow-x-hidden transition-all duration-200">
          <div className="flex justify-between items-center gap-2 mb-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-sm sm:text-base">{formatReceiver}</p>
              <span className="text-gray-500 ">|</span>
              <div className="flex items-center gap-1">
                <img
                  src={timer}
                  alt="clock"
                  className="w-3 h-3 sm:w-4 sm:h-4"
                />
                <p className="font-medium text-xs sm:text-sm">
                  {getFormattedDate}
                </p>
              </div>
            </div>
            {status === "success" && (
              <span className="text-green-500 text-xs sm:text-sm flex items-center gap-1">
                <img
                  src={checkCircle}
                  alt="sent"
                  className="w-4 h-4 sm:w-4 sm:h-4"
                />
              </span>
            )}
            {status === "failed" && (
              <span className="text-red-500 text-xs sm:text-sm flex items-center gap-1">
                <img
                  src={warningCircle}
                  alt="failed"
                  className="w-4 h-4 sm:w-4 sm:h-4"
                />
              </span>
            )}
          </div>
          <div className="max-w-full break-words whitespace-pre-wrap overflow-auto text-xs sm:text-sm">
            {displayMessage}
          </div>
          {media && (
            <div className="mb-2 flex items-center gap-1 mt-3">
              <img
                src={paperclip}
                alt="attachment"
                className="w-4 h-4 sm:w-5 sm:h-5"
              />
              <a
                className="text-[#017561] text-sm sm:text-base font-normal cursor-pointer"
                onClick={openMediaLink}
              >
                {fileName}
              </a>
            </div>
          )}
          {(status === "failed" || status === "pending") && (
            <div className="flex justify-between items-center mt-2 flex-wrap">
              <button
                onClick={() => sendMsgNow?.(id)}
                aria-label="Send message now"
                className="bg-[#017561] text-white rounded-full min-w-[80px] sm:min-w-[100px] h-[28px] sm:h-[32px] text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 sm:py-2 flex items-center justify-center gap-1 border-none cursor-pointer focus:ring-2 focus:ring-[#017561] focus:outline-none"
              >
                Send Now
                <img
                  src={paperPlaneRight}
                  alt="send"
                  className="w-3 h-3 sm:w-4 sm:h-4"
                />
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => handleReschedule(id)}
                  aria-label="Reschedule message"
                  className="bg-[#D7E5E3] rounded-full w-6 sm:w-8 h-6 sm:h-8 flex items-center justify-center border-none cursor-pointer focus:ring-2 focus:ring-gray-300 focus:outline-none"
                >
                  <img
                    src={pencilSimple}
                    alt="edit"
                    className="w-4 h-4 sm:w-5 sm:h-5"
                  />
                </button>
                <button
                  ref={deleteButtonRef}
                  onClick={() => handleLocalDelete(id)}
                  aria-label="Delete message"
                  className="bg-[#F2DBDB] rounded-full w-6 sm:w-8 h-6 sm:h-8 flex items-center justify-center border-none cursor-pointer focus:ring-2 focus:ring-gray-300 focus:outline-none"
                >
                  <img
                    src={trashSimple}
                    alt="delete"
                    className="w-4 h-4 sm:w-5 sm:h-5"
                  />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default MessageBubble;
