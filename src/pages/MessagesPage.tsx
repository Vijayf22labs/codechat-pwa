import { useEffect, useState, useRef } from "react";
import MessageBubble from "../components/MessageBubble";
import PageTemplate from "./PageTemplate";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import trashSimple from "../assets/trashSimple.svg";
import useTokenVerification from "../hooks/useTokenVerification";
import NoMsg from "../components/NoMsg";
import InfiniteScroll from "react-infinite-scroll-component";
import { memo } from "react";
import { deleteMsg } from "../api/apiConfig";
import ConfirmationDialog from "../components/ConfirmationDialog";
import { fetchMessagesByStatus } from "../api/apiConfig";
import MessageTabs from "../components/MessageTabs";
import { deliverMessageNow } from "../api/apiConfig";
import PWAPrompt from "./PWAPrompt";
//import IosLoginPage from "./IosLoginPage";
interface IMessage {
  _id: string;
  message: string;
  sender: string;
  receiver: string;
  scheduled_at: string;
  created_at: string;
  updated_at: string;
  status: "pending" | "success" | "failed";
  isActive: boolean;
  receiver_name: string;
  media: string;
  file_name: string;
}

const MessagesPage = memo(() => {
  const { isVerified } = useTokenVerification();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [apiError, setApiError] = useState<Error | null>(null);
  const [scheduledMessageCount, setScheduledMessageCount] = useState<number>(0);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [showConfirmationPopUp, setShowConfirmationPopUp] = useState(false);
  const [messageIdtobeDeleted, setMessageIdtoBeDeleted] = useState<
    string | null
  >(null);
  const deleteButtonRef = useRef<{ [key: string]: HTMLButtonElement | null }>(
    {}
  );
  const [instanceName, setInstanceName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"scheduled" | "history">(
    "scheduled"
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [scheduledCurrentPage, setScheduledCurrentPage] = useState<number>(1);
  const [successHistoryCurrentPage, setSuccessHistoryCurrentPage] =
    useState<number>(1);
  const [failedHistoryCurrentPage, setFailedHistoryCurrentPage] =
    useState<number>(1);
  const [scheduledTotalPages, setScheduledTotalPages] = useState<number>(1);
  const [successHistoryTotalPages, setSuccessHistoryTotalPages] =
    useState<number>(1);
  const [failedHistoryTotalPages, setFailedHistoryTotalPages] =
    useState<number>(1);
  const pageSize = 30;
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isTabLoading, setIsTabLoading] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [isPWAInstalled, setIsPWAInstalled] = useState(false);
  const isIOSPWA =
    typeof window !== "undefined" && (window.navigator as any).standalone;
  const fetchMessages = async () => {
    try {
      setApiError(null);
      setLoadingState(messages.length === 0);

      if (activeTab === "scheduled") {
        if (!hasMorePages(scheduledCurrentPage, scheduledTotalPages))
          return resetFetchMessages();

        await fetchMessagesByStatus(
          "pending",
          scheduledCurrentPage,
          setScheduledCurrentPage,
          setScheduledTotalPages,
          pageSize,
          setMessages,
          setScheduledMessageCount
        );
      } else {
        let hasFailedPages = hasMorePages(
          failedHistoryCurrentPage,
          failedHistoryTotalPages
        );
        let hasSuccessPages = hasMorePages(
          successHistoryCurrentPage,
          successHistoryTotalPages
        );

        if (!hasFailedPages && !hasSuccessPages) return resetFetchMessages();

        if (hasFailedPages) {
          await fetchMessagesByStatus(
            "failed",
            failedHistoryCurrentPage,
            setFailedHistoryCurrentPage,
            setFailedHistoryTotalPages,
            pageSize,
            setMessages
          );

          // Re-check if success pages exist after fetching failed messages
          hasSuccessPages = hasMorePages(
            successHistoryCurrentPage,
            successHistoryTotalPages
          );
        }

        // If there are no failed messages or we finished fetching them, check for success messages
        if (!hasFailedPages || hasSuccessPages) {
          await fetchMessagesByStatus(
            "success",
            successHistoryCurrentPage,
            setSuccessHistoryCurrentPage,
            setSuccessHistoryTotalPages,
            pageSize,
            setMessages
          );
        }
      }
    } catch (error) {
      setApiError(error as Error);
    } finally {
      setInitialLoading(false);
      setIsLoadingMore(false);
    }
  };

  const hasMorePages = (currentPage: number, totalPages: number) =>
    currentPage <= totalPages;

  const setLoadingState = (isFirstLoad: boolean) => {
    setInitialLoading(isFirstLoad);
    setIsLoadingMore(!isFirstLoad);
  };

  const handleCloseDialog = () => {
    setShowConfirmationPopUp(false);
    setMessageIdtoBeDeleted(null);
  };

  const resetFetchMessages = () => {
    setHasMore(false);
    setInitialLoading(false);
    setIsLoadingMore(false);
  };

  const handleConfirmDelete = (
    id: string,
    ref: React.RefObject<HTMLButtonElement>
  ) => {
    setMessageIdtoBeDeleted(id);
    deleteButtonRef.current!.current = ref.current;
    setShowConfirmationPopUp(true);
  };

  const handleDelete = async (): Promise<{ success: boolean }> => {
    const response = await deleteMsg(messageIdtobeDeleted as string);

    setShowConfirmationPopUp(false);
    if (response.success) {
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        setMessages((prevMessages) =>
          prevMessages.filter((message) => message._id !== messageIdtobeDeleted)
        );
        setScheduledMessageCount((prevCount) => Math.max(0, prevCount - 1));
        setMessageIdtoBeDeleted(null);
      }, 1500);
      return { success: true };
    } else {
      return { success: false };
    }
  };

  const handleDeliverNow = async (messageid: string) => {
    const success = await deliverMessageNow(messageid);
    if (success) {
      setMessages((prevMessages) =>
        prevMessages.filter((message) => message._id !== messageid)
      );
      setScheduledMessageCount((prevCount) => Math.max(0, prevCount - 1));
    }
  };

  const handleTabChange = (tab: "scheduled" | "history") => {
    setIsTabLoading(true);
    setMessages([]);
    setActiveTab(tab);

    setHasMore(true);
    setScheduledCurrentPage(1);
    setSuccessHistoryCurrentPage(1);
    setFailedHistoryCurrentPage(1);

    if (tab === "history") {
      setFailedHistoryTotalPages(1);
    } else {
      setScheduledTotalPages(1);
    }
  };

  useEffect(() => {
    if (isVerified) {
      const value = localStorage.getItem("instanceName");

      setInstanceName(value);
    }
  }, [isVerified]);

  useEffect(() => {
    if (instanceName) {
      fetchMessages().finally(() => {
        setIsTabLoading(false);
      });
    }
  }, [instanceName, activeTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowConfirmationPopUp(false);
        setMessageIdtoBeDeleted(null);
      }
    };

    if (showConfirmationPopUp) {
      document.addEventListener("keydown", handleKeyDown);
      modalRef.current?.focus();
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showConfirmationPopUp]);
  useEffect(() => {
    const checkPWAStatus = () => {
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches || // Chrome/Firefox
        (window.navigator as any).standalone || // iOS
        document.referrer.includes("android-app://") || // Android
        window.location.href.includes("?mode=pwa"); // Custom check

      setIsPWAInstalled(isStandalone);
    };

    // Initial check
    checkPWAStatus();

    // Set up media query listener
    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const listener = () => checkPWAStatus();
    mediaQuery.addEventListener("change", listener);

    // Check on visibility change (when app comes to foreground)
    document.addEventListener("visibilitychange", checkPWAStatus);

    // Cleanup
    return () => {
      mediaQuery.removeEventListener("change", listener);
      document.removeEventListener("visibilitychange", checkPWAStatus);
    };
  }, []); // Empty dependency array since we don't depend on any props or state

  if (!isVerified) {
    if (isIOSPWA) {
      navigate("/otp");
    }
    return (
      <div className="flex justify-center items-center h-screen w-screen text-center text-gray-500">
        <p>Verifying User...</p>
      </div>
    );
  }

  if (apiError) {
    throw apiError;
  }

  return (
    <PageTemplate>
      <div className="flex flex-col h-full ">
        <Header />
        <br />

        <div className="px-4 sm:px-5">
          <PWAPrompt />

          <div className="w-full h-full flex flex-col justify-center items-center gap-3 relative overflow-x-hidden mx-auto">
            <MessageTabs
              isPWAInstalled={isPWAInstalled}
              activeTab={activeTab}
              onTabChange={handleTabChange}
              scheduledMessageCount={scheduledMessageCount}
              setInitialLoading={setInitialLoading}
            />

            {initialLoading || isTabLoading ? (
              <div className="text-center flex justify-center items-center py-4 my-[50%]">
                <p className="text-center text-gray-600">Loading...</p>
              </div>
            ) : (
              <div
                className="text-left w-full sm:max-w-[600px] mx-auto  pb-14"
                id="scrollableDiv"
                style={{
                  height: "calc(100vh - 200px)",
                  marginTop: !isPWAInstalled ? "130px" : "70px",
                  overflow: "auto",
                  msOverflowStyle: "none",
                  scrollbarWidth: "none",
                }}
              >
                <InfiniteScroll
                  dataLength={messages.length}
                  next={fetchMessages}
                  hasMore={hasMore}
                  loader={
                    isLoadingMore && (
                      <div className="text-center flex justify-center items-center py-4">
                        <p className="text-center text-black">Loading...</p>
                      </div>
                    )
                  }
                  scrollThreshold={0.7}
                  scrollableTarget="scrollableDiv"
                >
                  {messages?.length === 0 ? (
                    <div className="text-center text-gray-500">
                      <NoMsg
                        activeTab={activeTab}
                        isPWAInstalled={isPWAInstalled}
                      />
                    </div>
                  ) : (
                    messages.map((message, index) => (
                      <div className="relative" key={index}>
                        {messageIdtobeDeleted === message._id && showToast ? (
                          <div className="toast-message flex items-center justify-start gap-3 h-16 w-full">
                            <span className="w-1 h-8 rounded-[100px] bg-red-400"></span>
                            <button className="bg-[#F2DBDB] text-white rounded-[100px] w-8 h-8 flex items-center justify-center p-1">
                              <img src={trashSimple} alt="delete" />
                            </button>
                            <span className="text-[14px] text-black">
                              Message deleted successfully
                            </span>
                          </div>
                        ) : (
                          <MessageBubble
                            key={message._id}
                            message={message.message}
                            date={message.scheduled_at}
                            id={message._id}
                            status={message.status}
                            dltMsg={(id, ref) => {
                              handleConfirmDelete(id, ref);
                            }}
                            sendMsgNow={(id) => {
                              handleDeliverNow(id);
                            }}
                            receiver={message.receiver}
                            receiverName={message.receiver_name}
                            media={message.media}
                            fileName={message.file_name}
                          />
                        )}
                        {index < messages.length - 1 && (
                          <hr className="border-t border-[#E0E0E0] mt-2" />
                        )}
                      </div>
                    ))
                  )}
                </InfiniteScroll>
              </div>
            )}

            {showConfirmationPopUp && (
              <ConfirmationDialog
                isOpen={showConfirmationPopUp}
                onClose={handleCloseDialog}
                onConfirm={handleDelete}
                modalRef={modalRef}
              />
            )}
          </div>
        </div>
        <div className="fixed bottom-0 left-0 w-full bg-white p-4 flex justify-center items-center gap-4">
          <button
            onClick={() => navigate("/schedule")}
            className="bg-[#017561] text-white rounded-3xl w-full md:w-[60%] xl:w-[40%] min-h-[44px] text-sm font-bold px-4 py-2 flex items-center justify-center gap-2 border-none cursor-pointer focus:ring-2 focus:ring-[#017561] focus:outline-none"
          >
            Schedule a message
          </button>
        </div>
      </div>
    </PageTemplate>
  );
});

export default MessagesPage;
