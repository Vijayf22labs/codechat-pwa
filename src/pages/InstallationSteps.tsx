import React, { useState } from "react";
import iosShare from "../assets/iosShare.png";
import iosHome from "../assets/iosAddToHomeScreen.png";
import iosName from "../assets/iosName.png";
import iosAppAdded from "../assets/iosAppAdded.png";
interface InstallationStepsProps {
  onClose: () => void;
}
const baseButtonClass =
  "flex py-3 px-4 rounded-full w-full text-center text-base font-bold justify-center";

const InstallationSteps: React.FC<InstallationStepsProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "Step 1",
      description: "Click on the <b>Share</b> button on the browser.",
      image: iosShare,
    },
    {
      title: "Step 2",
      description: "Click on <b>“Add to Home Screen”</b>.",
      image: iosHome,
    },
    {
      title: "Step 3",
      description: "Click on <b>“Add”</b>.",
      image: iosName,
    },
    {
      title: "Step 4",
      description: "Send Later will be added in your <b>home screen.</b>",
      image: iosAppAdded,
    },
  ];
  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg transform transition-transform duration-300 ease-in-out z-[10000]">
      <div className="p-6">
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />
        <div className=" mb-6">
          <h3 className="text-lg font-semibold text-gray-900 text-left">
            {steps[currentStep].title}
          </h3>
          <p
            className="text-left"
            dangerouslySetInnerHTML={{ __html: steps[currentStep].description }}
          />
        </div>
        <div className="flex justify-center mb-6">
          <img
            src={steps[currentStep].image}
            alt={steps[currentStep].title}
            className="w-48 h-48 object-contain"
          />
        </div>
        <div className="flex justify-between gap-4 w-full">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className={`${baseButtonClass} ${
              currentStep === 0
                ? "bg-gray-100 text-gray-400"
                : "text-[#017561] font-bold border border-[#017561]"
            }`}
          >
            {" "}
            Back
          </button>
          <button
            onClick={handleNext}
            className={`${baseButtonClass} ${`bg-[#017561] text-white`} `}
          >
            {currentStep === steps.length - 1 ? "Done" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};
export default InstallationSteps;
