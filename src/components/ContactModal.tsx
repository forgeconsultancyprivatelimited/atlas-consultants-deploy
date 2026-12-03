import React from 'react';
import { ContactForm } from './ContactForm';
import { X } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDescription?: string;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  initialDescription = '',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-10 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-lg bg-[#08090C] border border-[#303744] text-slate-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Close consultation modal"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="mb-8 pr-8">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            INITIATE ENGAGEMENT BRIEFING
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Let's discuss your next move.
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Share your strategic objectives. Our managing partners will evaluate your inquiry and respond within 24 hours.
          </p>
        </div>

        {/* Form */}
        <ContactForm initialDescription={initialDescription} onSuccessClose={onClose} />
      </div>
    </div>
  );
};
