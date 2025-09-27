import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm bg-gray-500/30">
      <div className="bg-slate-900 p-8 rounded-lg shadow-xl w-full h-full max-w-none max-h-none flex flex-col"> 
        <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-4">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <button onClick={onClose} className="btn btn-ghost btn-sm text-slate-400 hover:text-white">✕</button>
        </div>
        <div className="flex-grow overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
