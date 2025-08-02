import React, { useEffect, useState } from "react";
import PageTemplate from "../pages/PageTemplate";
import MessageForm from "../components/MessageForm";
import BackButton from "../components/BackButton";


interface RescheduleData {
  message: string;
  scheduledTime: string;
  receiver: string;
  receiverName: string;
  fileName?: string;
  media?: string;
  msgId: string;
}

const ReschedulePopUp: React.FC = () => {
  const [initialData, setInitialData] = useState<RescheduleData | null>(null);
  
  useEffect(() => {
    const storedData = localStorage.getItem("rescheduleData");
    if (storedData) {
      const parsedData = JSON.parse(storedData);
      setInitialData({
        message: parsedData.message,
        scheduledTime: parsedData.scheduledTime,
        receiver: parsedData.receiver,
        receiverName: parsedData.receiverName,
        fileName: parsedData.fileName,
        media: parsedData.media,
        msgId: parsedData.msgId,
      });
    }
  }, []);

  return (
    <PageTemplate>
         <BackButton/>
      <div className="w-screen h-[4px] bg-gray-100 shadow-inner shadow-gray-200"></div>
      <div className="px-4  sm:px-5">
        {initialData && (
          <MessageForm mode="reschedule" initialData={initialData} />
        )}
      </div>
    </PageTemplate>
  );
};

export default ReschedulePopUp;
