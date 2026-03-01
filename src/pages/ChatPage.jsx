import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { useAuth } from '../contexts/AuthContext';
import { Send, Paperclip, Smile, MoreVertical, Phone, Video, X, Image as ImageIcon, FileText, Mic, AlertCircle, Clock, ChevronLeft, CreditCard, Lock, CheckCircle, HelpCircle, AlertTriangle, Power, MessageSquare, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import axiosInstance from '../services/axios';
import { connectSocket, getSocket } from '../services/socket';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { useNotifications } from '../contexts/NotificationContext';

export const ChatPage = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();
    const { fetchNotifications } = useNotifications();
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [booking, setBooking] = useState(null);
    const [quickQuestion, setQuickQuestion] = useState(null);
    const [isLoadingQuickQuestion, setIsLoadingQuickQuestion] = useState(true);
    const [showQuestionForm, setShowQuestionForm] = useState(false);
    const [questionCount, setQuestionCount] = useState(1);
    const [questions, setQuestions] = useState(['']);
    const [isSubmittingQuestions, setIsSubmittingQuestions] = useState(false);
    const [isAnswering, setIsAnswering] = useState(false);
    const [currentAnswerIndex, setCurrentAnswerIndex] = useState(null);
    const [answerText, setAnswerText] = useState('');
    const [isCaseClosed, setIsCaseClosed] = useState(false);
    const [isLoadingMessages, setIsLoadingMessages] = useState(true);
    const [messagesLoadError, setMessagesLoadError] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);

    const prevMessagesLengthRef = useRef(0);

    const [timeLeft, setTimeLeft] = useState('');
    const [pendingTimeoutLeft, setPendingTimeoutLeft] = useState('');
    const [canCancel, setCanCancel] = useState(false);
    const [isQQExpanded, setIsQQExpanded] = useState(true); // Default expanded, user can toggle

    const scrollToBottom = () => {
        if (messagesContainerRef.current) {
            // Use scrollTop for instant scrolling without "swoosh" effect
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    };

    const isScrolledToBottom = () => {
        if (!messagesContainerRef.current) return true;
        const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
        // Consider "at bottom" if within 100px of bottom
        return scrollHeight - scrollTop - clientHeight < 100;
    };

    useEffect(() => {
        // Get user ID - support both _id and id
        const userId = user?._id || user?.id;

        console.log('🔄 [ChatPage] useEffect triggered:', {
            bookingId,
            isAuthenticated,
            userId: userId,
            authLoading,
            userRole: user?.role,
            user: user
        });

        // Wait for auth to finish loading
        if (authLoading) {
            console.log('⏳ [ChatPage] Auth still loading, waiting...');
            return;
        }

        if (bookingId && isAuthenticated && userId) {
            console.log('✅ [ChatPage] Initializing chat page:', { bookingId, userId });
            fetchBooking();
            fetchQuickQuestions();
            fetchChatMessages();
            const cleanup = setupSocket();
            return cleanup;
        } else if (bookingId && !isAuthenticated) {
            // User not logged in
            console.log('❌ [ChatPage] User not authenticated');
            setIsLoadingMessages(false);
            setMessagesLoadError('กรุณาล็อกอินเพื่อดูข้อความ');
        } else if (!bookingId) {
            // Missing bookingId
            console.log('❌ [ChatPage] Missing bookingId');
            setIsLoadingMessages(false);
            setMessagesLoadError('ไม่พบข้อมูลการจอง');
        } else {
            console.log('⚠️ [ChatPage] Unknown state:', {
                bookingId,
                isAuthenticated,
                hasUserId: !!userId,
                user: user
            });
            // Still try to fetch messages if we have bookingId and isAuthenticated
            if (bookingId && isAuthenticated) {
                console.log('⚠️ [ChatPage] User ID not found but authenticated, trying anyway...');
                fetchBooking();
                fetchQuickQuestions();
                fetchChatMessages();
            }
        }
    }, [bookingId, isAuthenticated, user?._id, user?.id, authLoading]);

    // Countdown Timer for pending_closure
    useEffect(() => {
        // Determine which object to use for pending_closure countdown
        let targetObject = null;
        if (quickQuestion && quickQuestion.status === 'pending_closure' && quickQuestion.closureRequestedAt) {
            targetObject = quickQuestion;
        } else if (booking && booking.status === 'pending_closure' && booking.closureRequestedAt) {
            targetObject = booking;
        }

        if (!targetObject) {
            setTimeLeft('');
            return;
        }

        const deadline = new Date(new Date(targetObject.closureRequestedAt).getTime() + 24 * 60 * 60 * 1000);

        const updateTimer = () => {
            const now = new Date();
            const difference = deadline - now;

            if (difference <= 0) {
                setTimeLeft('หมดเวลา');
            } else {
                const hours = Math.floor((difference / (1000 * 60 * 60)));
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((difference % (1000 * 60)) / 1000);
                setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [quickQuestion, booking]);

    // Countdown Timer for Pending (1 Hour Timeout) - Shared for Quick Questions and Specialized Services
    useEffect(() => {
        const isSpecializedService = ['ดูฤกษ์', 'วางฤกษ์', 'เบอร์มงคล', 'อื่นๆ', 'ลายมือ'].some(s => booking?.service?.includes(s));

        // Determine which object to use for "Pending" status and "CreatedAt"
        let targetObject = null;
        if (quickQuestion && quickQuestion.status === 'pending') {
            targetObject = quickQuestion;
        } else if (!quickQuestion && booking?.status === 'in-progress' && isSpecializedService) {
            targetObject = booking;
        }

        if (!targetObject || !targetObject.createdAt) {
            setPendingTimeoutLeft('');
            setCanCancel(false);
            return;
        }

        const createdAt = new Date(targetObject.createdAt).getTime();
        const deadline = createdAt + 2 * 60 * 1000; // 2 Minutes

        const updatePendingTimer = () => {
            const now = Date.now();
            const difference = deadline - now;

            if (difference <= 0) {
                setPendingTimeoutLeft('หมดเวลา');
                setCanCancel(true);
            } else {
                setCanCancel(false);
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((difference % (1000 * 60)) / 1000);
                setPendingTimeoutLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            }
        };

        updatePendingTimer();
        const interval = setInterval(updatePendingTimer, 1000);

        return () => clearInterval(interval);
    }, [quickQuestion, booking]);

    // useEffect(() => {
    //     if (messages.length === 0) return;

    //     const lastMessage = messages[messages.length - 1];
    //     const userId = user?._id || user?.id;

    //     // Check if the last message is from me
    //     const senderId = lastMessage.sender?._id || lastMessage.sender?.id || lastMessage.sender;
    //     const isMyMessage = senderId?.toString() === userId?.toString();

    //     if (isMyMessage) {
    //         // User requested NOT to scroll after sending
    //         // scrollToBottom();
    //     } else if (isScrolledToBottom()) {
    //         // Only auto-scroll for others' messages if already at bottom
    //         // scrollToBottom();
    //     }

    //     // Update previous length
    //     prevMessagesLengthRef.current = messages.length;
    // }, [messages]);

    // Scroll to bottom when quick question changes (initial load)
    useEffect(() => {
        if (quickQuestion && isScrolledToBottom()) {
            scrollToBottom();
        }
    }, [quickQuestion]);

    const setupSocket = () => {
        const userId = user?._id || user?.id;
        if (!bookingId || !userId) {
            console.log('⚠️ [ChatPage] Cannot setup socket:', { bookingId, userId });
            return;
        }

        connectSocket();
        const socket = getSocket();
        if (!socket) return;

        const role = user?.role || 'user';
        socket.emit('join-chat', { bookingId, userId, role });

        // Listen for new messages
        const handleNewMessage = (data) => {
            if (data.message) {
                setMessages(prev => [...prev, data.message]);
                // Mark as read
                markMessagesAsRead();
            }
        };

        socket.on('new-message', handleNewMessage);

        const handleRefresh = () => {
            console.log('🔄 [ChatPage] Realtime update signal received');
            fetchQuickQuestions();
            fetchBooking();
        };

        socket.on('quick-question-updated', handleRefresh);
        socket.on('new-question', handleRefresh);
        socket.on('booking-updated', handleRefresh);

        // Cleanup on unmount
        return () => {
            socket.off('new-message', handleNewMessage);
            socket.emit('leave-chat', { bookingId });
        };
    };

    const fetchChatMessages = async () => {
        if (!bookingId) {
            console.log('⚠️ [ChatPage] No bookingId provided');
            setIsLoadingMessages(false);
            return;
        }

        try {
            setIsLoadingMessages(true);
            setMessagesLoadError(null);
            const userId = user?._id || user?.id;
            console.log('📥 [ChatPage] Fetching chat messages for booking:', bookingId);
            console.log('📥 [ChatPage] User:', { id: userId, role: user?.role });

            // Add timeout to prevent infinite loading
            const timeoutId = setTimeout(() => {
                setIsLoadingMessages(false);
                setMessagesLoadError('การโหลดใช้เวลานานเกินไป กรุณาลองใหม่อีกครั้ง');
            }, 10000); // 10 seconds timeout

            const response = await axiosInstance.get(`/chat-messages/booking/${bookingId}`, {
                timeout: 8000 // 8 seconds timeout for axios
            });

            clearTimeout(timeoutId);
            console.log('📥 [ChatPage] Chat messages response:', response.data);

            if (response.data && response.data.success) {
                const messagesData = response.data.data || [];
                setMessages(messagesData);

                // Mark messages as read
                if (messagesData.length > 0) {
                    markMessagesAsRead();
                }

                if (response.data.isClosed) {
                    setIsCaseClosed(true);
                    console.log('🔒 [ChatPage] Case is closed, but showing', messagesData.length, 'messages');
                } else {
                    setIsCaseClosed(false);
                    console.log(`✅ [ChatPage] Loaded ${messagesData.length} messages`);
                }
            } else {
                // Response doesn't have success: true
                console.warn('⚠️ [ChatPage] Response does not have success: true', response.data);
                setMessages([]);
            }
        } catch (error) {
            console.error('❌ [ChatPage] Error fetching chat messages:', error);
            console.error('❌ [ChatPage] Error details:', {
                status: error.response?.status,
                message: error.response?.data?.message,
                data: error.response?.data,
                code: error.code,
                url: error.config?.url,
                method: error.config?.method
            });

            // Handle different error cases
            if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                // Request timeout
                setMessages([]);
                setMessagesLoadError('การเชื่อมต่อหมดเวลา กรุณาลองใหม่อีกครั้ง');
            } else if (error.response?.status === 400) {
                if (error.response?.data?.message?.includes('ปิดแล้ว')) {
                    setIsCaseClosed(true);
                    setMessages([]);
                } else {
                    // Invalid booking ID format
                    setMessages([]);
                    setMessagesLoadError('รูปแบบ ID การจองไม่ถูกต้อง');
                }
            } else if (error.response?.status === 403) {
                // No access
                setMessages([]);
                setMessagesLoadError('คุณไม่มีสิทธิ์เข้าถึงข้อความนี้');
            } else if (error.response?.status === 404) {
                // Booking not found or no messages yet
                setMessages([]);
                // This is normal for new bookings, don't show error
            } else if (!error.response) {
                // Network error or no response
                setMessages([]);
                setMessagesLoadError('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง');
            } else {
                // Other errors - still show empty messages
                setMessages([]);
                setMessagesLoadError('ไม่สามารถโหลดข้อความได้ กรุณาลองใหม่อีกครั้ง');
            }
        } finally {
            setIsLoadingMessages(false);
            console.log('✅ [ChatPage] Finished loading messages');
            // Scroll to bottom on initial load
            setTimeout(() => scrollToBottom(), 100);
        }
    };

    const markMessagesAsRead = async () => {
        try {
            await axiosInstance.put(`/chat-messages/booking/${bookingId}/read`);
            fetchNotifications(); // Update global badge
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    };

    const fetchBooking = async () => {
        try {
            const response = await axiosInstance.get(`/bookings/${bookingId}`);
            if (response.data.success) {
                console.log('📋 [ChatPage] Booking data:', response.data.data);
                console.log('📋 [ChatPage] Booking status:', response.data.data?.status);
                setBooking(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching booking:', error);
            // Only show error if it's not a 404 (booking might not exist yet)
            if (error.response?.status !== 404) {
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถโหลดข้อมูลการจองได้',
                    confirmButtonColor: '#9333ea'
                });
            }
        }
    };

    const fetchQuickQuestions = async () => {
        try {
            setIsLoadingQuickQuestion(true);
            console.log('🔍 [ChatPage] Fetching quick questions for booking:', bookingId);
            const response = await axiosInstance.get(`/quick-questions/booking/${bookingId}`);
            if (response.data.success) {
                // data can be null if no questions exist yet
                if (response.data.data) {
                    console.log('✅ [ChatPage] Quick question found:', response.data.data);
                    console.log('📊 [ChatPage] Quick question status:', response.data.data.status);

                    // If cancelled, treat as null to allow creating new question
                    if (response.data.data.status === 'cancelled') {
                        console.log('ℹ️ [ChatPage] Question is cancelled, treating as null');
                        setQuickQuestion(null);
                    } else {
                        setQuickQuestion(response.data.data);
                        if (response.data.data.status === 'closed') {
                            setIsCaseClosed(true);
                        }
                    }
                } else {
                    console.log('ℹ️ [ChatPage] No quick question found for this booking');
                    setQuickQuestion(null);
                }
            }
        } catch (error) {
            // Don't log or show error for 404 - it just means no questions exist yet
            if (error.response?.status === 404) {
                console.log('ℹ️ [ChatPage] No quick question found (404)');
                setQuickQuestion(null);
            } else {
                console.error('❌ [ChatPage] Error fetching quick questions:', error);
                setQuickQuestion(null);
            }
        } finally {
            setIsLoadingQuickQuestion(false);
        }
    };

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                Swal.fire({
                    icon: 'error',
                    title: 'ไฟล์ไม่ถูกต้อง',
                    text: 'กรุณาเลือกไฟล์รูปภาพเท่านั้น',
                    confirmButtonColor: '#9333ea'
                });
                return;
            }
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                Swal.fire({
                    icon: 'error',
                    title: 'ไฟล์ใหญ่เกินไป',
                    text: 'กรุณาเลือกไฟล์ที่มีขนาดไม่เกิน 5MB',
                    confirmButtonColor: '#9333ea'
                });
                return;
            }
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleEndSession = async () => {
        const isCallService = ['video', 'phone', 'audio'].includes(booking?.method);

        let modalHtml = '';
        if (isCallService) {
            modalHtml = `
                <div style="text-align: left; font-size: 13px; line-height: 1.6;">
                    <p style="margin-bottom: 12px; color: #dc2626;"><strong>🔴 สำหรับหมอดู</strong></p>
                    <p style="margin-bottom: 8px;">หากหมอดูกดปุ่ม "จบการสนทนา" ก่อนหมดเวลาที่กำหนด</p>
                    <p style="margin-bottom: 8px;">ระบบจะถือว่า หมอดูเป็นฝ่ายยุติการให้บริการ</p>
                    <p style="margin-bottom: 16px;">และจะ <strong>ไม่มีการตัดเครดิตเข้าระบบรายได้ของหมอดู</strong></p>
                    
                    <p style="margin-bottom: 12px;"><strong>📌 คำแนะนำ</strong></p>
                    <p style="margin-bottom: 8px;">กรณีให้คำปรึกษาเสร็จสิ้นก่อนหมดเวลา</p>
                    <p style="margin-bottom: 16px;">กรุณาให้ลูกดวงเป็นผู้กดปุ่ม "จบการสนทนา" ด้วยตนเอง</p>
                    
                    <p style="margin-bottom: 12px; color: #16a34a;"><strong>🟢 สำหรับลูกดวง</strong></p>
                    <p style="margin-bottom: 8px;">หากลูกดวงกดยืนยัน "จบการสนทนา" ก่อนหมดเวลา</p>
                    <p style="margin-bottom: 8px;">ระบบจะถือว่า การปรึกษาเสร็จสิ้นสมบูรณ์</p>
                    <p style="margin-bottom: 16px;">และถือว่า ยินยอมให้ระบบตัดเครดิตเพื่อชำระค่าบริการแก่หมอดู</p>

                    <p style="margin-top: 16px; font-size: 12px; color: #ef4444; border-top: 1px solid #fee2e2; pt-2">
                        ❌ เงื่อนไขนี้ไม่ใช้บังคับไปถึงกรณี ที่หมอดูไม่รับสายสนทนา
                    </p>
                </div>
            `;
        } else {
            modalHtml = `
                <div style="text-align: left; font-size: 14px; line-height: 1.6;">
                    <p style="margin-bottom: 12px;">คุณต้องการจบการสนทนาในตอนนี้ใช่หรือไม่?</p>
                    <p style="margin-bottom: 8px; color: #dc2626;"><strong>⚠️ ข้อควรระวัง</strong></p>
                    <p style="margin-bottom: 8px;">หากหมอดูกดจบการสนทนา ระบบจะถือว่าสิ้นสุดการให้บริการทันที</p>
                    <p style="margin-bottom: 16px;">หากลูกดวงกดจบการสนทนา ระบบจะทำการหักเครดิตเพื่อชำระค่าบริการ</p>
                </div>
            `;
        }

        const result = await Swal.fire({
            title: '<span style="font-size: 18px;">ยืนยันการจบการสนทนา</span>',
            html: modalHtml,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยันจบการสนทนา',
            cancelButtonText: 'ยกเลิก',
            width: '500px'
        });

        if (result.isConfirmed) {
            try {
                // Fetch latest booking state
                const latestRes = await axiosInstance.get(`/bookings/${booking._id}`);
                const latestBooking = latestRes.data?.data || booking;
                const isAnswered = latestBooking.isAnswered || false;

                const newStatus = isAnswered ? 'completed' : 'cancelled';
                const payload = { status: newStatus };

                if (newStatus === 'cancelled') {
                    payload.cancelReason = 'ยุติการสนทนาก่อนหมอดูตอบรับ';
                }

                await axiosInstance.put(`/bookings/${booking._id}`, payload);

                // Notify user via socket
                const socketInstance = getSocket();
                if (socketInstance) {
                    socketInstance.emit('end-call', { bookingId: booking._id });
                }

                if (newStatus === 'completed') {
                    await Swal.fire({
                        title: 'สำเร็จ',
                        text: 'การสนทนาจบลงแล้ว เครดิตถูกโอนเข้าบัญชีของคุณ',
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false
                    });
                } else {
                    await Swal.fire({
                        title: 'ยกเลิกสำเร็จ',
                        text: 'การสนทนาถูกยกเลิกเนื่องจากยังไม่มีการตอบรับ เครดิตถูกคืนให้ลูกค้า',
                        icon: 'info',
                        timer: 2000,
                        showConfirmButton: false
                    });
                }
                navigate(user?.role === 'advisor' ? '/advisor-dashboard' : '/my-bookings');
            } catch (error) {
                console.error('Error ending session:', error);
                Swal.fire('เกิดข้อผิดพลาด', 'ไม่สามารถดำเนินการได้', 'error');
            }
        }
    };

    const handleSend = async () => {
        // Must have either message or image
        if (!message.trim() && !selectedImage) return;

        // Check if case is closed
        // Only block if actually closed, not pending_closure (user can still chat until confirmed)
        if (isCaseClosed || (quickQuestion && quickQuestion.status === 'closed')) {
            Swal.fire({
                icon: 'warning',
                title: 'ไม่สามารถส่งข้อความได้',
                text: 'เคสนี้ถูกปิดแล้ว ไม่สามารถส่งข้อความได้',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        try {
            const formData = new FormData();
            formData.append('bookingId', bookingId);
            if (message.trim()) {
                formData.append('message', message);
            }
            if (selectedImage) {
                formData.append('image', selectedImage);
            }

            const response = await axiosInstance.post('/chat-messages', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                // Message will be added via socket event
                setMessage('');
                setSelectedImage(null);
                setImagePreview(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                // Mark as read
                markMessagesAsRead();
            }
        } catch (error) {
            console.error('Error sending message:', error);
            if (error.response?.status === 400 && error.response?.data?.message?.includes('ปิดแล้ว')) {
                setIsCaseClosed(true);
                Swal.fire({
                    icon: 'warning',
                    title: 'ไม่สามารถส่งข้อความได้',
                    text: 'เคสนี้ถูกปิดแล้ว ไม่สามารถส่งข้อความได้',
                    confirmButtonColor: '#9333ea'
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถส่งข้อความได้',
                    confirmButtonColor: '#9333ea'
                });
            }
        }
    };

    const handleQuestionCountChange = (count) => {
        setQuestionCount(count);
        setQuestions(Array(count).fill(''));
    };

    const handleQuestionChange = (index, value) => {
        const newQuestions = [...questions];
        newQuestions[index] = value;
        setQuestions(newQuestions);
    };

    const handleSubmitQuestions = async () => {
        // Validate questions
        if (questions.some(q => !q.trim())) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณากรอกคำถามให้ครบ',
                text: 'กรุณากรอกคำถามทั้งหมด',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        try {
            setIsSubmittingQuestions(true);
            const filteredQuestions = questions.filter(q => q.trim());
            const payload = {
                bookingId,
                questions: filteredQuestions,
                questionCount: filteredQuestions.length
            };

            console.log('🔍 [ChatPage] Submitting questions:', {
                bookingId,
                originalQuestionsCount: questions.length,
                filteredQuestionsCount: filteredQuestions.length,
                questions: filteredQuestions,
                questionCount: filteredQuestions.length
            });

            const response = await axiosInstance.post('/quick-questions', payload);

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'ตั้งคำถามสำเร็จ!',
                    text: `ระบบได้ตัดเครดิต ${response.data.data.creditsDeducted} เครดิตแล้ว`,
                    confirmButtonColor: '#9333ea',
                    timer: 2000
                });
                setQuickQuestion(response.data.data);
                setShowQuestionForm(false);
                setQuestions(['']);
                setQuestionCount(1);
                // Refresh user data to update credits
                await fetchQuickQuestions(); // Refresh quick question data
                if (user) {
                    // Refresh user credits via context
                    const { refreshUser } = await import('../contexts/AuthContext');
                    // Note: We can't directly call refreshUser here, so we'll use window.location.reload as fallback
                    setTimeout(() => {
                        window.location.reload();
                    }, 2000);
                }
            }
        } catch (error) {
            console.error('❌ [ChatPage] Error submitting questions:', error);
            console.error('❌ [ChatPage] Error response:', error.response?.data);
            console.error('❌ [ChatPage] Error status:', error.response?.status);
            console.error('❌ [ChatPage] Request payload:', {
                bookingId,
                questions: questions.filter(q => q.trim()),
                questionCount: questions.filter(q => q.trim()).length
            });

            const errorMessage = error.response?.data?.message || 'ไม่สามารถตั้งคำถามได้';

            // If error is "already exists", refresh quick question data
            if (errorMessage.includes('มีการตั้งคำถามสำหรับการจองนี้แล้ว')) {
                console.log('🔄 [ChatPage] Questions already exist, refreshing data...');
                await fetchQuickQuestions();
                Swal.fire({
                    icon: 'info',
                    title: 'มีคำถามอยู่แล้ว',
                    text: 'การจองนี้มีการตั้งคำถามอยู่แล้ว กรุณาดูคำถามด้านล่าง',
                    confirmButtonColor: '#9333ea',
                    timer: 3000
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: errorMessage,
                    confirmButtonColor: '#9333ea'
                });
            }
        } finally {
            setIsSubmittingQuestions(false);
        }
    };

    const handleAnswerQuestion = async (questionIndex) => {
        if (!answerText.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณากรอกคำตอบ',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        try {
            setIsAnswering(true);
            const response = await axiosInstance.put(`/quick-questions/${quickQuestion._id}/answer`, {
                questionIndex,
                answer: answerText
            });

            if (response.data.success) {
                setQuickQuestion(response.data.data);
                setAnswerText('');
                setCurrentAnswerIndex(null);
                Swal.fire({
                    icon: 'success',
                    title: 'ตอบคำถามสำเร็จ!',
                    confirmButtonColor: '#9333ea',
                    timer: 1500
                });
            }
        } catch (error) {
            console.error('Error answering question:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถตอบคำถามได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsAnswering(false);
        }
    };

    const handleCloseCase = async () => {
        const result = await Swal.fire({
            icon: 'question',
            title: 'ปิดเคส',
            text: 'คุณต้องการปิดเคสนี้หรือไม่?',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ปิดเคส',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                const response = await axiosInstance.put(`/quick-questions/${quickQuestion._id}/close`);
                if (response.data.success) {
                    setQuickQuestion(response.data.data);
                    // If status is pending_closure, don't set isCaseClosed yet
                    if (response.data.data.status === 'closed') {
                        setIsCaseClosed(true);
                        Swal.fire({
                            icon: 'success',
                            title: 'ปิดเคสสำเร็จ!',
                            text: 'ไม่สามารถแชทได้อีกต่อไป',
                            confirmButtonColor: '#9333ea',
                            timer: 1500
                        });
                    } else {
                        Swal.fire({
                            icon: 'info',
                            title: 'ส่งคำขอปิดเคสแล้ว',
                            text: 'รอผู้ใช้ยืนยันการปิดเคสภายใน 24 ชั่วโมง',
                            confirmButtonColor: '#9333ea',
                            timer: 3000
                        });
                        await fetchQuickQuestions();
                    }
                }
            } catch (error) {
                console.error('Error closing case:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถปิดเคสได้',
                    confirmButtonColor: '#9333ea'
                });
            }
        }
    };

    const handleConfirmClosure = async () => {
        const result = await Swal.fire({
            icon: 'question',
            title: 'ยืนยันการปิดเคส',
            text: 'คุณต้องการยืนยันการปิดเคสนี้หรือไม่? หลังจากปิดแล้วไม่สามารถแชทได้อีก หากมีข้อพิพาทให้กรุณาติดต่อแอดมิน',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                const response = await axiosInstance.put(`/quick-questions/${quickQuestion._id}/confirm-closure`);
                if (response.data.success) {
                    setQuickQuestion(response.data.data);
                    setIsCaseClosed(true);
                    Swal.fire({
                        icon: 'success',
                        title: 'ยืนยันการปิดเคสสำเร็จ!',
                        text: 'เคสถูกปิดแล้ว ไม่สามารถแชทได้อีกต่อไป',
                        confirmButtonColor: '#9333ea',
                        timer: 2000
                    });
                    await fetchQuickQuestions();
                }
            } catch (error) {
                console.error('Error confirming closure:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถยืนยันการปิดเคสได้',
                    confirmButtonColor: '#9333ea'
                });
            }
        }
    };

    const handleCancelQuestion = async () => {
        const result = await Swal.fire({
            text: 'คุณต้องการยกเลิกคำถามและรับเครดิตคืนใช่หรือไม่?',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ยืนยันยกเลิก',
            cancelButtonText: 'รอต่อไป'
        });

        if (result.isConfirmed) {
            try {
                const response = await axiosInstance.put(`/quick-questions/${quickQuestion._id}/cancel`);
                if (response.data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'ยกเลิกสำเร็จ',
                        text: 'ระบบได้ทำการคืนเครดิตให้คุณแล้ว',
                        timer: 2000
                    });
                    await refreshUser();
                    setQuickQuestion(null);
                    // Optionally fetch again to ensure sync, or just rely on null to show Create button
                    fetchQuickQuestions();
                }
            } catch (error) {
                console.error('Error canceling question:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถยกเลิกได้',
                });
            }
        }
    };



    const handleRequestCloseCase = async () => {
        const result = await Swal.fire({
            title: 'ยืนยันการจบงาน',
            text: 'คุณต้องการส่งคำขอจบงานให้ลูกค้าหรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            confirmButtonText: 'ส่งคำขอ',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await axiosInstance.put(`/bookings/${bookingId}`, { status: 'pending_closure' });

                await Swal.fire({
                    title: 'ส่งคำขอเรียบร้อย',
                    text: 'กรุณารอลูกค้ายืนยันการจบงาน',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });

                fetchBooking();
            } catch (error) {
                console.error('Error requesting close case:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถส่งคำขอได้'
                });
            }
        }
    };

    const handleConfirmCloseCaseByUser = async () => {
        const result = await Swal.fire({
            title: 'ยืนยันการปิดเคส',
            text: 'คุณได้รับงานครบถ้วนและต้องการปิดเคสใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#22c55e',
            confirmButtonText: 'ยืนยันปิดเคส',
            cancelButtonText: 'ยังไม่ปิด'
        });

        if (result.isConfirmed) {
            try {
                await axiosInstance.put(`/bookings/${bookingId}`, { status: 'completed' });

                await Swal.fire({
                    title: 'จบงานสำเร็จ',
                    text: 'ขอบคุณที่ใช้บริการ',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });

                window.location.reload();
            } catch (error) {
                console.error('Error confirming close case:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถจบงานได้'
                });
            }
        }
    };

    const userId = user?._id || user?.id;
    const advisorUserId = booking?.advisor?.user?._id || booking?.advisor?.user?.id;
    const isAdvisor = user?.role === 'advisor' || (advisorUserId?.toString() === userId?.toString());
    const advisor = booking?.advisor;
    const advisorUser = advisor?.user;
    const pricePerQuestion = advisor?.quickQuestionPrice || 50;

    // Debug: Log button visibility conditions
    useEffect(() => {
        if (quickQuestion && booking) {
            const canShowCreateNew = !isAdvisor && quickQuestion?.status === 'closed' && booking?.status === 'in-progress';
            console.log('🎯 [ChatPage] Create New Question button should show:', canShowCreateNew, {
                isAdvisor,
                quickQuestionStatus: quickQuestion?.status,
                bookingStatus: booking?.status,
                conditions: {
                    notAdvisor: !isAdvisor,
                    statusClosed: quickQuestion?.status === 'closed',
                    bookingInProgress: booking?.status === 'in-progress'
                }
            });
        }

    }, [quickQuestion, booking, isAdvisor]);

    // Simplified specialized service detection
    const isSpecializedService = React.useMemo(() => {
        const specialKeywords = ['ดูฤกษ์', 'วางฤกษ์', 'เบอร์มงคล', 'อื่นๆ', 'ลายมือ'];
        return specialKeywords.some(s => booking?.service?.includes(s));
    }, [booking?.service]);

    // Check if advisor has replied in chat (to hide cancellation alert)
    const hasAdvisorReplied = React.useMemo(() => {
        if (isAdvisor) return false;
        if (!messages || messages.length === 0) return false;

        const myId = user?._id || user?.id;

        return messages.some(msg => {
            // Get sender ID securely
            const senderId = msg.sender?._id || msg.sender?.id || (typeof msg.sender === 'string' ? msg.sender : null);

            // If sender exists and is NOT me, it must be the advisor (in a 1-on-1 chat)
            return senderId && myId && senderId.toString() !== myId.toString();
        });
    }, [messages, user, isAdvisor]);



    // Filter messages to show only those belonging to the current active quick question session
    const visibleMessages = React.useMemo(() => {
        // If it's NOT a Quick Question service (Category 3), show all messages
        const isQQService = booking?.service?.includes('1 คำถาม') || booking?.service?.includes('Quick Question');

        if (!isQQService || isSpecializedService) {
            return messages;
        }

        if (!quickQuestion) return []; // New session or cancelled - show nothing for QQ

        // If question exists (active, answered, closed, etc)
        // Show messages created AFTER the question was created (with buffer)
        const qqTime = new Date(quickQuestion.createdAt).getTime();

        return messages.filter(msg => {
            const msgTime = new Date(msg.createdAt).getTime();
            // 60s buffer for messages sent just before/during creation
            return msgTime >= qqTime - 60000; // 1 minute buffer
        });
    }, [messages, quickQuestion, booking]);

    return (
        <div className="flex flex-col h-[100dvh] bg-gray-50 fixed inset-0 z-50 overflow-hidden">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0 shadow-sm z-10 w-full safe-area-top">
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 mr-[-8px] text-gray-600"
                        onClick={() => navigate(-1)}
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                    <Avatar
                        src={advisorUser?.avatar && !advisorUser.avatar.includes('placeholder') ? advisorUser.avatar : undefined}
                        fallback={advisor?.displayName || 'หมอดู'}
                        size="md"
                    />
                    <div>
                        <h3 className="font-bold">{advisor?.displayName || 'หมอดู'}</h3>
                        <p className="text-sm text-green-600">● ออนไลน์</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* DEBUG: Booking Status: {booking?.status} */}

                    {/* Show "End Session" button for Advisor (For normal Chat/Trial) */}
                    {/* Show "End Session" button for Advisor (For normal Chat/Trial) - HIDE IF SPECIAL SERVICE */}
                    {isAdvisor && !quickQuestion && booking?.status === 'in-progress' && !(['ดูฤกษ์', 'วางฤกษ์', 'เบอร์มงคล', 'อื่นๆ', 'ลายมือ'].some(s => booking?.service?.includes(s))) && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleEndSession}
                            className="flex items-center gap-2"
                        >
                            <Power className="w-4 h-4" />
                            จบการสนทนา
                        </Button>
                    )}

                    {/* Advisor: Request Close Case (Only if In Progress) - HIDE IF Category 3 */}
                    {isAdvisor && booking?.status === 'in-progress' && (['ดูฤกษ์', 'วางฤกษ์', 'เบอร์มงคล', 'อื่นๆ', 'ลายมือ'].some(s => booking?.service?.includes(s))) && !quickQuestion && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleRequestCloseCase}
                            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white shadow-sm"
                        >
                            <Lock className="w-4 h-4" />
                            ปิดเคส
                        </Button>
                    )}

                    {/* User: Confirm Close Case (Only if Pending Closure) - HIDE IF Category 3 */}
                    {!isAdvisor && booking?.status === 'pending_closure' && (!quickQuestion || quickQuestion.status !== 'pending_closure') && (
                        <div className="flex items-center gap-2">
                            <span className="text-orange-600 text-xs font-medium bg-orange-50 px-2 py-1 rounded border border-orange-100 flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                ปิดอัตโนมัติใน {timeLeft}
                            </span>
                            <Button
                                size="sm"
                                onClick={handleConfirmCloseCaseByUser}
                                className="bg-green-600 hover:bg-green-700 text-white animate-pulse shadow-lg"
                            >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                ยืนยันปิดเคส
                            </Button>
                        </div>
                    )}

                    {/* Advisor: Show Waiting Status (If Pending Closure) */}
                    {isAdvisor && booking?.status === 'pending_closure' && (
                        <div className="flex flex-col items-end">
                            <div className="text-orange-500 text-sm font-medium flex items-center gap-1 bg-orange-50 px-2 py-1 rounded border border-orange-200">
                                <Clock className="w-4 h-4" /> รอลูกค้ายืนยัน
                            </div>
                            <span className="text-[10px] text-orange-400 mt-1">จะปิดอัตโนมัติใน {timeLeft}</span>
                        </div>
                    )}
                    {/* Show close button for advisor when not closed (Quick Question) */}
                    {isAdvisor && quickQuestion && (quickQuestion?.status === 'answered' || quickQuestion?.status === 'pending') && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCloseCase}
                            className="flex items-center gap-2"
                        >
                            <Lock className="w-4 h-4" />
                            ปิดเคส
                        </Button>
                    )}
                    {/* Show confirm button for user when status is pending_closure */}
                    {!isAdvisor && quickQuestion?.status === 'pending_closure' && (
                        <div className="flex items-center gap-2">
                            <span className="text-orange-600 text-xs font-medium bg-orange-50 px-2 py-1 rounded border border-orange-100 flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                ปิดอัตโนมัติใน {timeLeft}
                            </span>
                            <Button
                                size="sm"
                                onClick={handleConfirmClosure}
                                className="bg-green-600 hover:bg-green-700 text-white animate-pulse"
                            >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                ยืนยันปิดเคส
                            </Button>
                        </div>
                    )}
                    {/* Show "Create New Question" button for user when case is closed */}


                    {/* Show "Start Question" button for user when no questions yet (ONLY for Quick Question service) */}
                    {!isAdvisor && !quickQuestion && !isCaseClosed && booking?.status === 'in-progress' && (booking?.service?.includes('1 คำถาม') || booking?.service?.includes('Quick Question')) && (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setShowQuestionForm(true)}
                            className="flex items-center gap-2 bg-purple-600 text-white hover:bg-purple-700"
                        >
                            <MessageSquare className="w-4 h-4" />
                            ตั้งคำถาม
                        </Button>
                    )}

                </div>
            </div>

            {/* Pending 1 Hour Timeout Alert (Only if advisor hasn't replied yet) */}
            {!isAdvisor && ((quickQuestion?.status === 'pending') || (booking?.status === 'in-progress' && isSpecializedService)) && !hasAdvisorReplied && (
                <div className={`px-4 py-3 flex items-center justify-between shrink-0 transition-colors ${canCancel ? 'bg-red-50 border-b border-red-200' : 'bg-blue-50 border-b border-blue-200'}`}>
                    <div className="flex items-center gap-2 text-sm">
                        <Clock className={`w-4 h-4 ${canCancel ? 'text-red-500' : 'text-blue-500'}`} />
                        <span className={canCancel ? 'text-red-800 font-medium' : 'text-blue-800'}>
                            {canCancel
                                ? 'หากหมอดูยังไม่ตอบเกิน 2 นาที คุณสามารถยกเลิกงานได้'
                                : `คุณสามารถยกเลิกและขอเครดิตคืนได้หากหมอดูไม่ตอบภายใน ${pendingTimeoutLeft}`
                            }
                        </span>
                    </div>
                    {canCancel && (
                        <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                                if (quickQuestion) {
                                    handleCancelQuestion();
                                } else {
                                    // Handle specialized booking cancellation
                                    Swal.fire({
                                        icon: 'warning',
                                        title: 'ยกเลิกการจอง',
                                        text: 'คุณต้องการยกเลิกการจองและรับเครดิตคืนใช่หรือไม่?',
                                        showCancelButton: true,
                                        confirmButtonColor: '#ef4444',
                                        confirmButtonText: 'ยืนยันยกเลิก',
                                        cancelButtonText: 'รอต่อไป'
                                    }).then(async (result) => {
                                        if (result.isConfirmed) {
                                            try {
                                                await axiosInstance.put(`/bookings/${bookingId}`, {
                                                    status: 'cancelled',
                                                    cancelReason: 'หมอดูไม่ตอบเกิน 2 นาที'
                                                });
                                                Swal.fire({
                                                    icon: 'success',
                                                    text: 'ระบบได้ทำการคืนเครดิตให้คุณแล้ว',
                                                    timer: 2000
                                                });
                                                await refreshUser(); // Update UI credits
                                                navigate('/my-bookings');
                                            } catch (error) {
                                                console.error('Error canceling booking:', error);
                                                Swal.fire('เกิดข้อผิดพลาด', 'ไม่สามารถยกเลิกได้', 'error');
                                            }
                                        }
                                    });
                                }
                            }}
                            className="ml-2 whitespace-nowrap bg-red-600 hover:bg-red-700 text-white shadow-md font-bold px-3 py-1.5"
                        >
                            ยกเลิกและขอเครดิตคืน
                        </Button>
                    )}
                </div>
            )}

            {/* Safety Warning */}
            <div className="bg-orange-50 border-b border-orange-100 px-4 py-2 flex items-center justify-center gap-2 text-xs md:text-sm text-orange-800">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <p className="font-medium text-center">
                    คำเตือน: ห้ามแลกเปลี่ยน Line ID, เบอร์โทร หรือช่องทางติดต่อภายนอก เพื่อความปลอดภัยและป้องกันการฉ้อโกง หากตรวจสอบพบจะถูกระงับบัญชี
                </p>
            </div>

            {/* Quick Questions Section */}
            {
                quickQuestion && (
                    <div className="bg-purple-50 border-b border-purple-200 transition-all duration-300 shadow-sm">
                        {/* Compact Header - Click to Toggle */}
                        <div
                            className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-purple-100 select-none"
                            onClick={() => setIsQQExpanded(!isQQExpanded)}
                        >
                            <h4 className="font-semibold text-purple-900 text-sm flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" />
                                <span>คำถามด่วน ({quickQuestion.totalQuestions} ข้อ)</span>
                                {!isQQExpanded && (
                                    <span className="text-xs text-gray-500 font-normal ml-2 truncate max-w-[150px]">
                                        - {quickQuestion.questions[0]?.question}
                                    </span>
                                )}
                            </h4>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${quickQuestion.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                    quickQuestion.status === 'answered' ? 'bg-green-100 text-green-800 border-green-200' :
                                        quickQuestion.status === 'pending_closure' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                            'bg-gray-100 text-gray-800 border-gray-200'
                                    }`}>
                                    {quickQuestion.status === 'pending' ? 'รอตอบ' :
                                        quickQuestion.status === 'answered' ? 'ตอบแล้ว' :
                                            quickQuestion.status === 'pending_closure' ?
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {timeLeft ? `นับถอยหลังปิดเคสภายใน ${timeLeft}` : 'รอยืนยันการปิด'}
                                                </span>
                                                : 'ปิดแล้ว'
                                    }
                                </span>
                                <div className="text-purple-400">
                                    {isQQExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </div>
                            </div>
                        </div>

                        {/* Collapsible Body */}
                        {isQQExpanded && (
                            <div className="px-4 py-3 space-y-3 max-h-[35vh] overflow-y-auto custom-scrollbar bg-purple-50/30">
                                {quickQuestion.questions.map((q, index) => (
                                    <div key={index} className="bg-white rounded-lg p-4 border border-purple-200">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded">
                                                        คำถาม {index + 1}
                                                    </span>
                                                </div>
                                                <p className="text-gray-800 font-medium mb-2">{q.question}</p>
                                                {q.answer ? (
                                                    <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                                            <span className="text-xs font-medium text-green-800">คำตอบ</span>
                                                        </div>
                                                        <p className="text-gray-800">{q.answer}</p>
                                                        {q.answeredAt && (
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                ตอบเมื่อ: {new Date(q.answeredAt).toLocaleString('th-TH')}
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    isAdvisor && quickQuestion.status === 'pending' && (
                                                        <div className="mt-2">
                                                            {currentAnswerIndex === index ? (
                                                                <div className="space-y-2">
                                                                    <textarea
                                                                        value={answerText}
                                                                        onChange={(e) => setAnswerText(e.target.value)}
                                                                        placeholder="พิมพ์คำตอบ..."
                                                                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                                        rows="3"
                                                                    />
                                                                    <div className="flex gap-2">
                                                                        <Button
                                                                            size="sm"
                                                                            onClick={() => handleAnswerQuestion(index)}
                                                                            disabled={isAnswering || !answerText.trim()}
                                                                            className="flex-1"
                                                                        >
                                                                            ส่งคำตอบ
                                                                        </Button>
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            onClick={() => {
                                                                                setCurrentAnswerIndex(null);
                                                                                setAnswerText('');
                                                                            }}
                                                                        >
                                                                            ยกเลิก
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                // Answer Button removed as requested
                                                                // User wants regular chat response
                                                                null
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )
            }

            {/* Question Form Modal */}
            {
                showQuestionForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold text-gray-900">ตั้งคำถามด่วน</h3>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setShowQuestionForm(false);
                                            setQuestions(['']);
                                            setQuestionCount(1);
                                        }}
                                    >
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        เลือกจำนวนคำถาม
                                    </label>
                                    <div className="flex gap-2 flex-wrap">
                                        {[1, 2, 3, 4, 5].map((count) => (
                                            <button
                                                key={count}
                                                onClick={() => handleQuestionCountChange(count)}
                                                className={`px-4 py-2 rounded-lg border-2 transition-colors ${questionCount === count
                                                    ? 'border-purple-500 bg-purple-50 text-purple-700 font-semibold'
                                                    : 'border-gray-300 text-gray-700 hover:border-purple-300'
                                                    }`}
                                            >
                                                {count} คำถาม
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2">
                                        ราคา: {pricePerQuestion} เครดิต/คำถาม (รวม {pricePerQuestion * questionCount} เครดิต)
                                    </p>
                                </div>

                                <div className="space-y-4 mb-4">
                                    {questions.map((q, index) => (
                                        <div key={index}>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                คำถาม {index + 1}
                                            </label>
                                            <textarea
                                                value={q}
                                                onChange={(e) => handleQuestionChange(index, e.target.value)}
                                                placeholder={`กรอกคำถามที่ ${index + 1}...`}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                rows="3"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="flex gap-3">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setShowQuestionForm(false);
                                            setQuestions(['']);
                                            setQuestionCount(1);
                                        }}
                                        className="flex-1"
                                    >
                                        ยกเลิก
                                    </Button>
                                    <Button
                                        onClick={handleSubmitQuestions}
                                        disabled={isSubmittingQuestions || questions.some(q => !q.trim())}
                                        className="flex-1"
                                    >
                                        {isSubmittingQuestions ? 'กำลังส่ง...' : `ส่งคำถาม (${pricePerQuestion * questionCount} เครดิต)`}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Messages */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 space-y-4">
                {(isLoadingMessages || authLoading) ? (
                    <div className="flex flex-col justify-center items-center h-full">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400 mb-2" />
                        <p className="text-gray-500">กำลังโหลดข้อความ...</p>
                        {authLoading && (
                            <p className="text-xs text-gray-400 mt-2">กำลังตรวจสอบสิทธิ์การเข้าถึง...</p>
                        )}
                        {!authLoading && isLoadingMessages && (
                            <p className="text-xs text-gray-400 mt-2">กำลังโหลดข้อความจากเซิร์ฟเวอร์... (Booking: {bookingId})</p>
                        )}
                    </div>
                ) : messagesLoadError ? (
                    <div className="flex flex-col justify-center items-center h-full">
                        <p className="text-red-500 mb-4">{messagesLoadError}</p>
                        {messagesLoadError.includes('ล็อกอิน') ? (
                            <button
                                onClick={() => window.location.href = '/login'}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                            >
                                ไปหน้าเข้าสู่ระบบ
                            </button>
                        ) : (
                            <button
                                onClick={fetchChatMessages}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                            >
                                <RefreshCw className="w-4 h-4" />
                                ลองใหม่อีกครั้ง
                            </button>
                        )}
                    </div>
                ) : (isCaseClosed || (quickQuestion && quickQuestion.status === 'closed')) && visibleMessages.length === 0 ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="text-center">
                            <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-500 font-semibold">เคสนี้ถูกปิดแล้ว</p>
                            {!isAdvisor && booking?.status === 'in-progress' && (
                                <p className="text-gray-400 text-sm mt-2">คุณสามารถสร้างคำถามใหม่ได้โดยกดปุ่ม "สร้างคำถามใหม่" ด้านบน</p>
                            )}
                        </div>
                    </div>
                ) : visibleMessages.length === 0 ? (
                    <div className="flex justify-center items-center h-full">
                        <p className="text-gray-500">
                            {quickQuestion || booking?.service?.includes('อื่นๆ') || booking?.service?.includes('ดูฤกษ์') || !(booking?.service?.includes('1 คำถาม') || booking?.service?.includes('Quick Question')) ? 'เริ่มแชทกันเลย!' : 'กรุณากดปุ่มตั้งคำถามด้านขวาบนเพื่อเริ่มต้นการสนทนา'}
                        </p>
                    </div>
                ) : (
                    visibleMessages.map((msg, index) => {
                        const userId = user?._id || user?.id;
                        const senderId = msg.sender?._id || msg.sender?.id;
                        const isUserMessage = senderId?.toString() === userId?.toString() ||
                            (msg.sender?.role === 'user' && senderId?.toString() === userId?.toString());

                        // Debug first message to see data structure
                        if (index === 0) {
                            console.log('🔍 [ChatPage] First message data:', {
                                msg,
                                sender: msg.sender,
                                senderId,
                                userId,
                                isUserMessage,
                                advisorUser,
                                advisor
                            });
                        }

                        // Get sender name - prioritize sender.name, fallback to advisor displayName
                        const senderName = msg.sender?.name || (isUserMessage ? 'คุณ' : (advisor?.displayName || 'หมอดู'));

                        // Get sender avatar - for advisor messages, prefer sender.avatar, fallback to advisorUser.avatar
                        const senderAvatar = isUserMessage
                            ? user?.avatar
                            : (msg.sender?.avatar || advisorUser?.avatar || undefined);

                        return (
                            <div
                                key={msg._id || msg.id || index}
                                className={`flex ${isUserMessage ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex gap-2 max-w-md ${isUserMessage ? 'flex-row-reverse' : ''}`}>
                                    {!isUserMessage && (
                                        <Avatar
                                            src={senderAvatar && !senderAvatar.includes('placeholder') && senderAvatar !== 'null' && senderAvatar !== 'undefined' ? senderAvatar : undefined}
                                            fallback={senderName || 'หมอดู'}
                                            size="sm"
                                        />
                                    )}
                                    <div>
                                        <div
                                            className={`px-4 py-2 rounded-2xl ${isUserMessage
                                                ? 'bg-purple-600 text-white'
                                                : 'bg-white border border-gray-200'
                                                }`}
                                        >
                                            {msg.imageUrl && msg.imageUrl.startsWith('http') && !msg.imageUrl.includes('placeholder.com') && (
                                                <div className="mb-2">
                                                    <img
                                                        src={msg.imageUrl}
                                                        alt="Chat image"
                                                        className="w-48 h-48 object-cover rounded-lg cursor-pointer shadow-sm hover:opacity-90 transition-opacity"
                                                        onClick={() => window.open(msg.imageUrl, '_blank')}
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            )}
                                            {msg.message && (
                                                <p className="text-sm">{msg.message || msg.text}</p>
                                            )}
                                        </div>
                                        <div className={`flex items-center mt-1 px-1 ${isUserMessage ? 'justify-end gap-2' : ''}`}>
                                            <p className="text-xs text-gray-500">
                                                {msg.createdAt
                                                    ? format(new Date(msg.createdAt), 'HH:mm', { locale: th })
                                                    : msg.timestamp
                                                        ? format(new Date(msg.timestamp), 'HH:mm', { locale: th })
                                                        : new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
                                                }
                                            </p>
                                            {isUserMessage && msg.isRead && (
                                                <span className="text-[10px] text-gray-500 font-medium">
                                                    อ่านแล้ว
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="bg-white border-t border-gray-200 p-4">
                {isCaseClosed || (quickQuestion && quickQuestion.status === 'closed') ? (
                    <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
                        <Lock className="w-5 h-5 text-gray-400 mr-2" />
                        <p className="text-gray-500 text-sm">เคสนี้ถูกปิดแล้ว ไม่สามารถส่งข้อความได้</p>
                    </div>
                ) : (
                    <>
                        {/* Image Preview */}
                        {imagePreview && (
                            <div className="mb-3 relative inline-block">
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-32 h-32 object-cover rounded-lg border-2 border-purple-300 shadow-md"
                                />
                                <button
                                    onClick={handleRemoveImage}
                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                        <div className="flex items-center gap-3">
                            {/* Image upload button - available for all services */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageSelect}
                                accept="image/*"
                                className="hidden"
                            />
                            {/* messaging logic */}
                            {(() => {
                                const isMessagingBlocked = isCaseClosed ||
                                    (quickQuestion && quickQuestion.status === 'closed') ||
                                    (!quickQuestion && !isAdvisor && (booking?.service?.includes('1 คำถาม') || booking?.service?.includes('Quick Question')));

                                return (
                                    <>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={isMessagingBlocked}
                                            title="แนบรูปภาพ"
                                        >
                                            <Paperclip className="w-5 h-5" />
                                        </Button>

                                        <Input
                                            placeholder={isMessagingBlocked ? "กรุณาตั้งคำถามก่อน..." : "พิมพ์ข้อความ..."}
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                                            className="flex-1"
                                            disabled={isMessagingBlocked}
                                        />
                                        <Button
                                            onClick={handleSend}
                                            disabled={(!message.trim() && !selectedImage) || isMessagingBlocked}
                                        >
                                            <Send className="w-5 h-5" />
                                        </Button>
                                    </>
                                );
                            })()}
                        </div>
                    </>
                )}
            </div>
        </div >
    );
};
