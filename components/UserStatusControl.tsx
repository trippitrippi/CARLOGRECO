
import React from 'react';
import { UserStatus } from '../types';
import OnlineIcon from './icons/OnlineIcon';
import DndIcon from './icons/DndIcon';
import InvisibleIcon from './icons/InvisibleIcon';

interface UserStatusControlProps {
  status: UserStatus;
  onStatusChange: (status: UserStatus) => void;
}

const STATUS_OPTIONS: { value: UserStatus; label: string; icon: React.ReactNode }[] = [
    { value: 'Online', label: 'Online', icon: <OnlineIcon /> },
    { value: 'Do Not Disturb', label: 'Do Not Disturb', icon: <DndIcon /> },
    { value: 'Invisible', label: 'Invisible', icon: <InvisibleIcon /> },
];

const UserStatusControl: React.FC<UserStatusControlProps> = ({ status, onStatusChange }) => {
    const selectedStatus = STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full">
                <label htmlFor="user-status" className="text-gray-300 font-semibold">Your Status</label>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                    {selectedStatus.icon}
                    <span>{selectedStatus.label}</span>
                </div>
            </div>
            <select
                id="user-status"
                value={status}
                onChange={(e) => onStatusChange(e.target.value as UserStatus)}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-600 bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
            >
                {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default UserStatusControl;
