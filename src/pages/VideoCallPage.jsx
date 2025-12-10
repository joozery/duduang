import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    Phone,
    PhoneOff,
    Clock
} from 'lucide-react';

export const VideoCallPage = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();

    const [isVideoOn, setIsVideoOn] = useState(true);
    const [isAudioOn, setIsAudioOn] = useState(true);
    const [duration, setDuration] = useState(0);
    const [isConnected, setIsConnected] = useState(false);

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);

    useEffect(() => {
        // Simulate connection
        setTimeout(() => setIsConnected(true), 2000);

        // Timer
        const timer = setInterval(() => {
            setDuration(prev => prev + 1);
        }, 1000);

        // Get user media
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                .then(stream => {
                    if (localVideoRef.current) {
                        localVideoRef.current.srcObject = stream;
                    }
                })
                .catch(err => console.error('Error accessing media devices:', err));
        }

        return () => clearInterval(timer);
    }, []);

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleVideo = () => {
        setIsVideoOn(!isVideoOn);
        // TODO: Toggle video track
    };

    const toggleAudio = () => {
        setIsAudioOn(!isAudioOn);
        // TODO: Toggle audio track
    };

    const endCall = () => {
        if (confirm('คุณต้องการจบการสนทนาหรือไม่?')) {
            // TODO: End call and cleanup
            navigate('/my-bookings');
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 relative">
            {/* Remote Video */}
            <div className="absolute inset-0">
                {isConnected ? (
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-800">
                        <div className="text-center text-white">
                            <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-xl">กำลังเชื่อมต่อ...</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Local Video (PiP) */}
            <div className="absolute top-8 right-8 w-64 h-48 bg-gray-800 rounded-lg overflow-hidden shadow-2xl z-10">
                <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />
                {!isVideoOn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                        <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center">
                            <span className="text-2xl font-bold text-white">คุณ</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Timer */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
                <Card variant="glass" padding="md" className="backdrop-blur-xl">
                    <div className="flex items-center gap-2 text-white">
                        <Clock className="w-5 h-5" />
                        <span className="text-xl font-mono font-bold">{formatDuration(duration)}</span>
                    </div>
                </Card>
            </div>

            {/* Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
                <Card variant="glass" padding="lg" className="backdrop-blur-xl">
                    <div className="flex items-center gap-4">
                        <Button
                            variant={isVideoOn ? 'primary' : 'danger'}
                            size="lg"
                            onClick={toggleVideo}
                            className="w-14 h-14 rounded-full p-0"
                        >
                            {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
                        </Button>

                        <Button
                            variant={isAudioOn ? 'primary' : 'danger'}
                            size="lg"
                            onClick={toggleAudio}
                            className="w-14 h-14 rounded-full p-0"
                        >
                            {isAudioOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                        </Button>

                        <Button
                            variant="danger"
                            size="lg"
                            onClick={endCall}
                            className="w-14 h-14 rounded-full p-0"
                        >
                            <PhoneOff className="w-6 h-6" />
                        </Button>
                    </div>
                </Card>
            </div>

            {/* Warning - Low Credits */}
            <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-10">
                <Card variant="glass" padding="md" className="backdrop-blur-xl bg-orange-500/20">
                    <p className="text-white text-sm font-semibold">
                        ⚠️ เครดิตเหลือน้อย - เติมเงินเพื่อใช้งานต่อ
                    </p>
                </Card>
            </div>
        </div>
    );
};
