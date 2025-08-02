import React from 'react';
import { useNavigate } from 'react-router-dom';
import backBtn from '../assets/backCaret.svg';

interface BackButtonProps {
  onClick?: () => void;
}

const BackButton: React.FC<BackButtonProps> = ({ onClick }) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <button 
      onClick={handleClick}
      className="flex items-center gap-1 p-1"
      aria-label="Go back"
    >
      <img 
        src={backBtn} 
        alt="Back" 
        className="w-5 h-5" 
      />
      <span className="text-sm font-medium">Back</span>
    </button>
  );
};

export default BackButton;
