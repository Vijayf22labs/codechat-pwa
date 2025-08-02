import noMsg from "../assets/noMsg.svg";
interface NoMsgProps {
  activeTab: "scheduled" | "history";
  isPWAInstalled: boolean;
}

const NoMsg: React.FC<NoMsgProps> = ({ activeTab, isPWAInstalled }) => (
  <div
    className="w-full h-full flex justify-center items-center flex-col gap-5 px-4 sm:px-8 "
    style={{ marginTop: !isPWAInstalled ? "50px" : "40px" }}
  >
    <div className="text-md text-[rgb(0,0,0,0.6)] text-center flex  flex-col justify-center items-center">
      {activeTab === "scheduled"
        ? "You have no scheduled messages."
        : "You have no sent messages"}
      <img src={noMsg} alt="no messages" className="mt-5" />
    </div>
  </div>
);

export default NoMsg;
