
import headerIcon from "../assets/icon-16.png";
import labelIcon from "../assets/addLabel.svg";

import { useNavigate } from 'react-router-dom';

const Header = () => {
  
  const navigate = useNavigate();

  return (
    <>
      <div className="fixed bg-white z-50 top-0 left-0 w-full flex flex-col ">
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <span className="flex items-center gap-x-2">
            <img
              src={headerIcon}
              alt="Header Icon"
              className="w-6 h-6 sm:w-7 sm:h-7"
            />
            <h2 className="text-black font-bold text-base sm:text-lg md:text-xl">
              Send Later
            </h2>
          </span>
          <div className="flex gap-x-4">
            
            <button 
              onClick={() => navigate('/labels')}
              className="p-1"
              aria-label="Manage labels"
            >
              <img src={labelIcon} alt="Label" className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="w-full h-[4px] bg-gray-100 shadow-inner shadow-gray-200" />
      </div>
      
  
    </>
  );
};

export default Header;
