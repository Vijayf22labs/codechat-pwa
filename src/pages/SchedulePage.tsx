import React from "react";

import PageTemplate from "./PageTemplate";
import MessageForm from "../components/MessageForm";
import BackButton from "../components/BackButton";


interface SchedulePopUpProps {
  currentMessage?: string;
}

const SchedulePopUp: React.FC<SchedulePopUpProps> = ({ currentMessage }) => {
  
  return (
    <PageTemplate>
      <BackButton />
      <div className="w-screen h-[4px] bg-gray-100 shadow-inner shadow-gray-200"></div>
      <div className="px-4 sm:px-5">
        <MessageForm
          mode="schedule"
          initialData={currentMessage ? { message: currentMessage } : undefined}
        />
      </div>
    </PageTemplate>
  );
};

export default SchedulePopUp;
