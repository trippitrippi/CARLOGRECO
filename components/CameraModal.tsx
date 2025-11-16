import React, { useRef, useEffect, useState, useCallback } from 'react';
import CameraIcon from './icons/CameraIcon';
import XIcon from './icons/XIcon';
import SpinnerIcon from './icons/SpinnerIcon';

interface CameraModalProps {
    onCapture: (imageDataUrl: string) => void;
    onClose: () => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ onCapture, onClose }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const startCamera = useCallback(async () => {
        setError(null);
        setIsLoading(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user' },
                audio: false 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    setIsLoading(false);
                };
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError("Could not access the camera. Please check permissions and try again.");
            setIsLoading(false);
        }
    }, []);
    
    useEffect(() => {
        startCamera();
        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [startCamera]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                onCapture(imageDataUrl);
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full max-w-2xl bg-gray-900 border border-gray-700 rounded-lg shadow-2xl p-4" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-2 right-2 p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-700 z-10">
                    <XIcon />
                </button>
                <div className="w-full aspect-video bg-black rounded-lg overflow-hidden relative flex items-center justify-center">
                    {isLoading && <SpinnerIcon />}
                    {error && <p className="text-red-400 text-center px-4">{error}</p>}
                    <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover ${isLoading || error ? 'hidden' : 'block'}`} />
                </div>
                <div className="mt-4 flex justify-center">
                    <button
                        onClick={handleCapture}
                        disabled={isLoading || !!error}
                        className="w-20 h-20 bg-white/20 hover:bg-white/30 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Capture Photo"
                    >
                        <CameraIcon/>
                    </button>
                </div>
                 <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
        </div>
    );
};

export default CameraModal;