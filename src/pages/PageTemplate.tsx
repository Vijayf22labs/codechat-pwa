import React from "react";

interface IProps {
  children: React.ReactNode;
}

const PageTemplate: React.FC<IProps> = ({ children }) => {
  return (
    <div className="w-full max-w-full mx-auto min-h-[250px]  py-4  sm:py-5 bg-white bg-opacity-35 rounded-2xl overflow-x-hidden overflow-y-auto">
      {children}
    </div>
  );
};

export default PageTemplate;
