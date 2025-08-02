import React from "react";
import trashSimple from "../assets/trashSimple.svg";
interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  modalRef: React.RefObject<HTMLDivElement>;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  modalRef,
}) => {
  if (!isOpen) return null;
  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!modalRef.current) return;
    const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.key === "Tab") {
      if (!e.shiftKey && document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      } else if (e.shiftKey && document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    }
  };
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Close only if clicking the overlay (not the modal content)
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      ref={modalRef}
      onKeyDown={handleModalKeyDown}
      onClick={handleOverlayClick}
      className="fixed inset-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50 transition-opacity duration-300 focus:outline-none"
    >
      <div className="w-4/6 sm:w-[80%] bg-white p-5 rounded-lg shadow-md">
        <button
          aria-label="Delete message"
          className="bg-[#F2DBDB] mx-auto rounded-full w-6 sm:w-8 h-6 sm:h-8 flex items-center justify-center border-none cursor-pointer focus:ring-2 focus:ring-gray-300 focus:outline-none"
        >
          <img
            src={trashSimple}
            alt="delete"
            className="w-4 h-4 sm:w-5 sm:h-5"
          />
        </button>
        <p className="mb-4 text-center text-sm text-black">
          Are you sure you want to delete this message?
        </p>
        <div className="flex justify-center gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-sm text-black focus:ring-2 focus:ring-gray-300 focus:outline-none"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded-full text-sm focus:ring-2 focus:ring-red-300 focus:outline-none"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;
