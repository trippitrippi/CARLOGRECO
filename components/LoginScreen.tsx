
import React, { useState } from 'react';
import { User } from '../types';
import { COUNTRIES } from '../constants/countries';
import WalkieTalkieMoscowIcon from './icons/WalkieTalkieMoscowIcon';

interface LoginScreenProps {
    onLogin: (user: User) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
    const [nickname, setNickname] = useState('');
    const [countryCode, setCountryCode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const trimmedNickname = nickname.trim();
        if (trimmedNickname.length < 3) {
            setError('Nickname must be at least 3 characters long.');
            return;
        }
        
        const userId = `${trimmedNickname}-${Math.random().toString(36).substring(2, 8)}`;
        const user: User = { 
            id: userId, 
            nickname: trimmedNickname, 
            isVisible: true, // isVisible is deprecated but kept for type safety
            isChatAvailable: true,
            countryCode: countryCode || undefined,
            status: 'Online', // Default status on login
        };
        onLogin(user);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4 font-sans">
            <div className="w-full max-w-md mx-auto bg-gray-800 rounded-xl shadow-2xl p-8 border border-gray-700">
                <header className="text-center mb-6">
                    <div className="flex justify-center mb-4">
                        <WalkieTalkieMoscowIcon />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                        Walkie Talkie
                    </h1>
                    <p className="text-gray-400 mt-2">Join the P2P Network</p>
                </header>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="nickname" className="block text-lg font-semibold text-gray-300 mb-2">
                            Your Nickname
                        </label>
                        <input
                            id="nickname"
                            type="text"
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            placeholder="e.g., Neo"
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                            required
                            minLength={3}
                        />
                    </div>
                    
                    <div className="mb-4">
                        <label htmlFor="country" className="block text-lg font-semibold text-gray-300 mb-2">
                            Location (Optional)
                        </label>
                        <select
                            id="country"
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                        >
                            <option value="">Do not show flag</option>
                            {COUNTRIES.map(c => (
                                <option key={c.code} value={c.code}>
                                    {c.flag} {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                     <p className="text-sm text-gray-500 mb-6">
                       Your Peer ID will be generated from your nickname and will be used by others to call you directly on the P2P network.
                    </p>

                    <button
                        type="submit"
                        disabled={!nickname.trim()}
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-lg hover:shadow-blue-500/50 transition-all duration-300"
                    >
                        Join Network
                    </button>
                    {error && (
                        <p className="text-red-400 text-sm text-center mt-4 bg-red-900/50 p-2 rounded-md">{error}</p>
                    )}
                </form>
            </div>
        </div>
    );
};

export default LoginScreen;
