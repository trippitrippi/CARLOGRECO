
import React, { useEffect } from 'react';
import XIcon from './icons/XIcon';

interface NotificationProps {
    message: string;
    onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000); // Auto-close after 5 seconds
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed top-5 right-5 bg-blue-500 text-white px-4 py-3 rounded-lg shadow-lg animate-fade-in-down z-[100] flex items-center gap-4">
            <p>{message}</p>
            <button onClick={onClose} className="p-1 -mr-2 rounded-full hover:bg-white/20">
              <XIcon />
            </button>
        </div>
    );
};

export default Notification;
