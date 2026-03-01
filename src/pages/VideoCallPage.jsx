import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import axiosInstance from '../services/axios';
import { connectSocket } from '../services/socket';
import SimplePeer from 'simple-peer';
import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    PhoneOff,
    Clock,
    Volume2,
    VolumeX,
    User
} from 'lucide-react';
import Swal from 'sweetalert2';

export const VideoCallPage = () => {
    const { bookingId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const callType = searchParams.get('type') || 'video';

    const [isVideoOn, setIsVideoOn] = useState(callType === 'video');
    const [isAudioOn, setIsAudioOn] = useState(true);
    const [isSpeakerOn, setIsSpeakerOn] = useState(true);
    const [duration, setDuration] = useState(0);
    const [isConnected, setIsConnected] = useState(false);
    const [booking, setBooking] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [connectionError, setConnectionError] = useState(null);
    const [hasAudio, setHasAudio] = useState(false);
    const [remoteStream, setRemoteStream] = useState(null);
    const [localStream, setLocalStream] = useState(null); // State version to trigger effects

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const localStreamRef = useRef(null);
    const peerRef = useRef(null);
    const socketRef = useRef(null);
    const timerRef = useRef(null);
    const audioContextRef = useRef(null);
    const isMountedRef = useRef(true);
    const signalBufferRef = useRef([]);
    const callingSoundRef = useRef(null);

    // Fetch booking data AND start media stream in parallel
    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const response = await axiosInstance.get(`/bookings/${bookingId}`);
                if (response.data.success) {
                    const bookingData = response.data.data;
                    setBooking(bookingData);

                    // Auto-set isAnswered=true ทันทีที่เข้าหน้า call
                    // ไม่ว่าจะเข้าจาก dashboard ปุ่มรับสาย หรือ link โดยตรงก็ตาม
                    if (!bookingData.isAnswered) {
                        axiosInstance.put(`/bookings/${bookingId}`, { isAnswered: true })
                            .then(() => console.log('✅ isAnswered set to true on call page enter'))
                            .catch(err => console.error('⚠️ Failed to set isAnswered:', err));
                    }
                }
            } catch (error) {
                console.error('Error fetching booking:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: 'ไม่สามารถโหลดข้อมูลการจองได้',
                    confirmButtonColor: '#9333ea'
                }).then(() => navigate('/my-bookings'));
            } finally {
                setIsLoading(false);
            }
        };

        const getMedia = async () => {
            console.log('🎤 Requesting media devices early...');
            try {
                const constraints = {
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    },
                    video: callType === 'video' ? {
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    } : false
                };

                const stream = await navigator.mediaDevices.getUserMedia(constraints);
                console.log('✅ Media stream obtained early');

                if (isMountedRef.current) {
                    localStreamRef.current = stream;
                    setLocalStream(stream); // trigger peer connection effect
                    if (localVideoRef.current && callType === 'video') {
                        localVideoRef.current.srcObject = stream;
                    }
                } else {
                    stream.getTracks().forEach(t => t.stop());
                }
            } catch (err) {
                console.error('❌ Early media error:', err);
                // We will handle this error again in setupCall if it persists
            }
        };

        fetchBooking();
        getMedia();

        return () => {
            isMountedRef.current = false;
        };
    }, [bookingId, callType, navigate]);

    // Effect to attach remote stream when it becomes available and video element is mounted
    useEffect(() => {
        if (remoteStream && remoteVideoRef.current && isConnected) {
            console.log('📺 Attaching remote stream to video element', {
                hasVideoTrack: remoteStream.getVideoTracks().length > 0,
                videoTrackEnabled: remoteStream.getVideoTracks()[0]?.enabled
            });

            // Explicitly enable video tracks again just in case
            remoteStream.getVideoTracks().forEach(track => {
                track.enabled = true;
            });

            remoteVideoRef.current.srcObject = remoteStream;

            // Attempt to play
            remoteVideoRef.current.play().catch(err => {
                console.warn('⚠️ Video play error inside effect:', err);
                if (err.name === 'NotAllowedError') {
                    // Auto-play policy issue, try muting first
                    remoteVideoRef.current.muted = true;
                    remoteVideoRef.current.play().then(() => {
                        // Unmute after a delay if speaker is on
                        if (isSpeakerOn) {
                            setTimeout(() => {
                                if (remoteVideoRef.current) {
                                    remoteVideoRef.current.muted = false;
                                }
                            }, 500);
                        }
                    });
                }
            });
        }
    }, [remoteStream, isConnected, isSpeakerOn]);

    // Effect to setup Socket and Signaling Listeners (Buffer incoming signals)
    useEffect(() => {
        if (!booking || !user || isLoading) return;

        const socket = connectSocket();
        socketRef.current = socket;

        console.log('🔌 Setting up signaling listeners...');

        // Clear buffer when resetting
        signalBufferRef.current = [];

        const handleSignal = (data) => {
            console.log('📥 Signal received:', data.signal.type || 'ICE');
            if (peerRef.current) {
                try {
                    peerRef.current.signal(data.signal);
                } catch (err) {
                    console.error('❌ Error processing signal:', err);
                }
            } else {
                console.log('⏳ Peer not ready, buffering signal...');
                signalBufferRef.current.push(data.signal);
            }
        };

        socket.on('signal', handleSignal);

        socket.on('call-ended', () => {
            console.log('📴 Call ended by peer');
            cleanup();
            Swal.fire({
                icon: 'info',
                title: 'คู่สนทนาวางสาย',
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                navigate(user?.role === 'advisor' ? '/advisor-dashboard' : '/my-bookings');
            });
        });

        socket.on('call-rejected', () => {
            console.log('🚫 Call rejected by advisor');
            cleanup();
            Swal.fire({
                icon: 'warning',
                title: 'หมอดูปฏิเสธการโทร',
                text: 'หมอดูไม่สามารถรับสายในขณะนี้ได้ กรุณาลองใหม่อีกครั้ง',
                confirmButtonColor: '#9333ea',
                confirmButtonText: 'ตกลง',
                timer: 4000
            }).then(() => {
                navigate('/advisors');
            });
        });

        socket.on('peer-disconnected', () => {
            console.log('📴 Peer disconnected unexpectedly');
            cleanup();
            Swal.fire({
                icon: 'info',
                title: 'คู่สนทนาตัดการเชื่อมต่อ',
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                navigate(user?.role === 'advisor' ? '/advisor-dashboard' : '/my-bookings');
            });
        });

        return () => {
            socket.off('signal', handleSignal);
            socket.off('call-ended');
            socket.off('call-rejected');
            socket.off('peer-disconnected');
        };
    }, [booking, user, isLoading]);

    // Effect to create Peer Connection when both booking/user and localStream are ready
    useEffect(() => {
        if (!booking || !user || !socketRef.current || !localStream || isConnected) return;

        const socket = socketRef.current;
        const stream = localStreamRef.current;
        const userId = user?.id || user?._id;
        const bookingUserId = (booking?.user?._id || booking?.user)?.toString();
        const isInitiator = bookingUserId === userId?.toString();
        const role = user?.role || (isInitiator ? 'user' : 'advisor');

        const createPeerConnection = () => {
            if (peerRef.current) return;

            console.log(`🔧 Establishing peer connection (Initiator: ${isInitiator})...`);

            // Play Waiting Sound if Initiator
            if (isInitiator) {
                const sound = new Audio('/sounds/calling.wav');
                sound.loop = true;
                sound.play().catch(e => console.warn('Could not play calling sound:', e));
                callingSoundRef.current = sound;
            }

            const peer = new SimplePeer({
                initiator: isInitiator,
                trickle: true,
                stream: stream,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:stun1.l.google.com:19302' },
                        { urls: 'stun:stun2.l.google.com:19302' },
                        { urls: 'stun:stun3.l.google.com:19302' },
                        { urls: 'stun:stun4.l.google.com:19302' },
                        // TURN relay servers (fallback when P2P fails behind NAT/firewall)
                        {
                            urls: 'turn:openrelay.metered.ca:80',
                            username: 'openrelayproject',
                            credential: 'openrelayproject'
                        },
                        {
                            urls: 'turn:openrelay.metered.ca:443',
                            username: 'openrelayproject',
                            credential: 'openrelayproject'
                        },
                        {
                            urls: 'turn:openrelay.metered.ca:443?transport=tcp',
                            username: 'openrelayproject',
                            credential: 'openrelayproject'
                        }
                    ]
                }
            });

            peerRef.current = peer;

            peer.on('signal', (signal) => {
                console.log('📡 Sending signal:', signal.type || 'ICE');
                socket.emit('signal', { bookingId, signal });
            });

            peer.on('stream', (remoteStream) => {
                console.log('✅ Remote stream established');
                setRemoteStream(remoteStream);
                setIsConnected(true);
                setConnectionError(null);

                // Setup secondary audio play for reliability
                const audio = new Audio();
                audio.srcObject = remoteStream;
                audio.play().then(() => {
                    setIsSpeakerOn(true);
                }).catch(e => console.warn('⚠️ Audio play failed:', e));

                if (timerRef.current) clearInterval(timerRef.current);
                timerRef.current = setInterval(() => {
                    setDuration(prev => prev + 1);
                }, 1000);
            });

            peer.on('connect', () => {
                console.log('✅ Peer P2P connected');
                setIsConnected(true);
                // Stop Calling Sound
                if (callingSoundRef.current) {
                    callingSoundRef.current.pause();
                    callingSoundRef.current.currentTime = 0;
                    callingSoundRef.current = null;
                }
            });

            peer.on('error', (err) => {
                console.error('❌ SimplePeer error:', err);
                if (!isConnected) {
                    setConnectionError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
                }
            });

            // Process any signals that were buffered while we were waiting for media/setup
            if (signalBufferRef.current.length > 0) {
                console.log(`📦 Processing ${signalBufferRef.current.length} buffered signals...`);
                // Process offer first if it exists in buffer
                const offer = signalBufferRef.current.find(s => s.type === 'offer');
                if (offer) {
                    peer.signal(offer);
                    signalBufferRef.current = signalBufferRef.current.filter(s => s.type !== 'offer');
                }

                signalBufferRef.current.forEach(sig => {
                    try {
                        peer.signal(sig);
                    } catch (e) {
                        console.error('Error processing buffered signal:', e);
                    }
                });
                signalBufferRef.current = [];
            }
        };

        const handleRoomJoined = ({ roomSize }) => {
            console.log(`🏠 Joined room: size=${roomSize}`);
            if (isInitiator) {
                if (roomSize >= 2) {
                    createPeerConnection();
                } else {
                    console.log('👤 Waiting for recipient...');
                    socket.once('peer-joined', () => {
                        console.log('✅ Peer joined room, starting call...');
                        createPeerConnection();
                    });
                }
            } else {
                console.log('👤 Receiver ready');
                createPeerConnection();
            }
        };

        socket.once('room-joined', handleRoomJoined);
        console.log('🚪 Joining call room...');
        socket.emit('join-call', { bookingId, userId, role });

        return () => {
            socket.off('room-joined', handleRoomJoined);
        };
    }, [booking, user, localStream, isConnected, isLoading]);

    // Auto-disconnect when duration limit is reached
    useEffect(() => {
        if (!booking?.duration || !isConnected) return;

        const maxDuration = booking.duration * 60;

        if (duration >= maxDuration) {
            console.log(`⏰ Duration limit reached (${booking.duration} minutes), auto-disconnecting...`);

            cleanup();

            // อัปเดต booking เป็น completed ผ่าน API (เหมือนกับกดปุ่มจบการสนทนา)
            axiosInstance.put(`/bookings/${bookingId}`, {
                status: 'completed',
                completedAt: new Date()
            }).catch(err => console.error('⚠️ Failed to complete booking on timeout:', err));

            Swal.fire({
                icon: 'info',
                title: '⏰ หมดเวลาการสนทนา',
                text: `การสนทนาสิ้นสุดลงตามเวลาที่กำหนด (${booking.duration} นาที)`,
                confirmButtonColor: '#9333ea',
                timer: 3000,
                showConfirmButton: false
            }).then(() => {
                if (isMountedRef.current) {
                    navigate(user?.role === 'advisor' ? '/advisor-dashboard' : '/my-bookings');
                }
            });
        }
    }, [duration, booking?.duration, isConnected, navigate, user?.role]);

    const cleanup = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
        if (callingSoundRef.current) {
            callingSoundRef.current.pause();
            callingSoundRef.current.currentTime = 0;
            callingSoundRef.current = null;
        }
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
        }
        if (peerRef.current) {
            peerRef.current.destroy();
            peerRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        if (socketRef.current) {
            if (socketRef.current.connected) {
                socketRef.current.emit('end-call', { bookingId });
                socketRef.current.disconnect();
            }
            socketRef.current = null;
        }
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleVideo = () => {
        if (localStreamRef.current) {
            const videoTrack = localStreamRef.current.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoOn(videoTrack.enabled);
            }
        }
    };

    const toggleAudio = () => {
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsAudioOn(audioTrack.enabled);
            }
        }
    };

    const toggleSpeaker = () => {
        const newSpeakerState = !isSpeakerOn;
        setIsSpeakerOn(newSpeakerState);
        if (remoteVideoRef.current) {
            remoteVideoRef.current.muted = !newSpeakerState; // muted = true when speaker is off
            console.log(`🔊 Speaker ${newSpeakerState ? 'ON' : 'OFF'}, muted: ${!newSpeakerState}`);
        }
    };

    const forcePlayAudio = async () => {
        console.log('🔊 Force playing audio...');

        // Resume AudioContext if suspended
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
            try {
                await audioContextRef.current.resume();
                console.log('✅ AudioContext resumed');
            } catch (err) {
                console.error('❌ Failed to resume AudioContext:', err);
            }
        }

        if (remoteVideoRef.current) {
            remoteVideoRef.current.muted = false;
            remoteVideoRef.current.volume = 1.0;

            try {
                await remoteVideoRef.current.play();
                console.log('✅ Audio playing successfully');
                setIsSpeakerOn(true);
            } catch (err) {
                console.error('❌ Failed to play audio:', err);
            }
        }
    };

    const endCall = async () => {
        const result = await Swal.fire({
            title: '<span style="font-size: 18px;">ยืนยันการจบการสนทนา</span>',
            html: `
                <div style="text-align: left; font-size: 13px; line-height: 1.6;">
                    <p style="margin-bottom: 12px; color: #7c3aed;"><strong>📋 คำแนะนำสำหรับลูกดวง</strong></p>
                    <p style="margin-bottom: 8px;">หากกดยืนยัน "จบการสนทนา" ก่อนหมดเวลา</p>
                    <p style="margin-bottom: 8px;">ระบบจะถือว่า การปรึกษาเสร็จสิ้นสมบูรณ์</p>
                    <p style="margin-bottom: 16px;">และยินยอมให้ระบบ <strong>ตัดเครดิตเพื่อชำระค่าบริการแก่หมอดู</strong></p>
                    <p style="font-size: 12px; color: #ef4444; border-top: 1px solid #fee2e2; padding-top: 12px; margin-bottom: 0;">
                        ❌ เงื่อนไขนี้ไม่ใช้บังคับไปถึงกรณี ที่หมอดูไม่รับสายสนทนา
                    </p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยันจบการสนทนา',
            cancelButtonText: 'ยกเลิก',
            width: '500px'
        });

        if (result.isConfirmed) {
            cleanup();

            // Update booking status based on whether it was answered
            try {
                // Fetch latest booking state to be sure about isAnswered status
                const latestRes = await axiosInstance.get(`/bookings/${bookingId}`);
                const latestBooking = latestRes.data?.data || booking;

                const isAnswered = latestBooking.isAnswered || false;
                const newStatus = isAnswered ? 'completed' : 'cancelled';

                const payload = {
                    status: newStatus
                };

                if (newStatus === 'completed') {
                    payload.completedAt = new Date();
                } else {
                    payload.cancelReason = user?.role === 'advisor' ? 'หมอดูยกเลิกสายเรียกเข้า' : 'ลูกดวงยกเลิกสายเรียกเข้าก่อนการเชื่อมต่อ';
                }

                await axiosInstance.put(`/bookings/${bookingId}`, payload);
            } catch (error) {
                console.error('Error updating booking status:', error);
            }

            // Small delay to ensure socket event is processed
            await new Promise(resolve => setTimeout(resolve, 500));

            // Navigate to my bookings with calls tab
            navigate(user?.role === 'advisor' ? '/advisor-dashboard' : '/my-bookings?tab=calls');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900">
                <div className="text-center text-white">
                    <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-xl">กำลังโหลด...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 relative">
            {/* Remote Video */}
            <div className="absolute inset-0" onClick={isConnected ? forcePlayAudio : undefined}>
                {isConnected ? (
                    <>
                        <video
                            ref={remoteVideoRef}
                            autoPlay
                            playsInline
                            volume={1.0}
                            className="w-full h-full object-cover"
                        />
                        {/* Audio Indicator */}
                        {hasAudio && (
                            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-green-500/90 rounded-lg">
                                <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                                <span className="text-white text-sm font-semibold">กำลังมีเสียง</span>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-purple-900 to-gray-900">
                        {/* Advisor Profile Image */}
                        {booking?.advisor && (
                            <div className="mb-8">
                                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-purple-400 shadow-2xl mb-4">
                                    {booking.advisor.user?.avatar ? (
                                        <img
                                            src={booking.advisor.user.avatar}
                                            alt={booking.advisor.displayName}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-purple-600 flex items-center justify-center">
                                            <User className="w-16 h-16 text-white" />
                                        </div>
                                    )}
                                </div>
                                <h2 className="text-2xl font-bold text-white text-center">{booking.advisor.displayName || 'หมอดู'}</h2>
                            </div>
                        )}

                        <div className="text-center text-white">
                            <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-xl">กำลังเชื่อมต่อ...</p>
                            {connectionError && (
                                <p className="text-red-400 mt-2">{connectionError}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Local Video (PiP) */}
            {callType === 'video' && (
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
                                <User className="w-8 h-8 text-white" />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Timer - Purple Background */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
                <div className="bg-purple-600 px-6 py-3 rounded-full shadow-lg">
                    <div className="flex items-center gap-2 text-white">
                        <Clock className="w-5 h-5" />
                        <span className="text-2xl font-mono font-bold">{formatDuration(duration)}</span>
                    </div>
                </div>
            </div>



            {/* UI Controls Overlay */}
            <div className="absolute bottom-32 left-0 right-0 z-10 px-6">
                <div className="max-w-md mx-auto flex items-center justify-center gap-6">
                    <button
                        onClick={toggleVideo}
                        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${isVideoOn ? 'bg-white/20 text-white backdrop-blur-md' : 'bg-red-500 text-white'}`}
                    >
                        {isVideoOn ? <Video className="w-8 h-8" /> : <VideoOff className="w-8 h-8" />}
                    </button>

                    <button
                        onClick={toggleAudio}
                        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${isAudioOn ? 'bg-white/20 text-white backdrop-blur-md' : 'bg-red-500 text-white'}`}
                    >
                        {isAudioOn ? <Mic className="w-8 h-8" /> : <MicOff className="w-8 h-8" />}
                    </button>

                </div>
            </div>

            {/* Bottom Bar - End Call Button (เฉพาะ user เท่านั้น) */}
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-20 px-4 py-2 safe-area-bottom">
                {user?.role === 'advisor' ? (
                    <div className="w-full text-center py-1">
                        <p className="text-xs text-gray-400 leading-snug">
                            📌 <span className="font-semibold text-gray-500">คำแนะนำ</span> กรณีให้คำปรึกษาเสร็จสิ้นก่อนหมดเวลา กรุณาให้ลูกดวงกดปุ่ม "จบการสนทนา" ด้วยตนเอง มิฉะนั้นจะไม่มีการตัดเครดิตเข้าระบบรายได้ของหมอดู
                        </p>
                    </div>
                ) : (
                    <Button
                        variant="danger"
                        size="lg"
                        onClick={endCall}
                        className="w-full flex items-center justify-center gap-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl py-4 font-bold text-lg shadow-lg"
                    >
                        <PhoneOff className="w-6 h-6" />
                        จบการสนทนา
                    </Button>
                )}
            </div>
        </div>
    );
};
