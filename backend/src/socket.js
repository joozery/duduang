import { Server } from 'socket.io';
import Advisor from './models/Advisor.model.js';

let io;

export const initializeSocket = (server) => {
    const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:3000',
        'https://xn--24-3qi3ca8iof.com',
        'https://www.xn--24-3qi3ca8iof.com',
        'https://ดูดวง24.com',
        'https://www.ดูดวง24.com'
    ];

    io = new Server(server, {
        cors: {
            origin: (origin, callback) => {
                const allowed = allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production';
                if (allowed || !origin) {
                    callback(null, true);
                } else {
                    console.log('⚠️ Socket CORS Warning:', origin);
                    callback(null, true); // Permissive for now to fix user issue
                }
            },
            credentials: true,
            methods: ['GET', 'POST']
        },
        transports: ['polling', 'websocket'],
        pingTimeout: 60000,
        pingInterval: 25000
    });

    // Store active calls: { bookingId: { userSocketId, advisorSocketId } }
    const activeCalls = new Map();

    // Store online advisors: { advisorId: socketId }
    const onlineAdvisors = new Map();

    io.on('connection', (socket) => {
        console.log(`✅ Client connected: ${socket.id}`);

        // Handle advisor online status
        socket.on('advisor-online', async ({ advisorId }) => {
            if (advisorId) {
                onlineAdvisors.set(advisorId, socket.id);
                try {
                    await Advisor.findByIdAndUpdate(advisorId, { isOnline: true });
                    console.log(`🟢 Advisor ${advisorId} is now online`);
                    // Broadcast to all clients that advisor is online
                    io.emit('advisor-status-changed', { advisorId, isOnline: true });
                } catch (error) {
                    console.error('Error updating advisor online status:', error);
                }
            }
        });

        // Handle advisor offline status
        socket.on('advisor-offline', async ({ advisorId }) => {
            if (advisorId) {
                onlineAdvisors.delete(advisorId);
                try {
                    await Advisor.findByIdAndUpdate(advisorId, { isOnline: false });
                    console.log(`🔴 Advisor ${advisorId} is now offline`);
                    // Broadcast to all clients that advisor is offline
                    io.emit('advisor-status-changed', { advisorId, isOnline: false });
                } catch (error) {
                    console.error('Error updating advisor offline status:', error);
                }
            }
        });

        // Join user specific room for notifications
        socket.on('join-user-room', ({ userId }) => {
            if (userId) {
                const roomName = `user-${userId}`;
                socket.join(roomName);
                console.log(`👤 User ${userId} joined notification room: ${roomName}`);
            }
        });

        // Join a room for a specific booking
        socket.on('join-call', ({ bookingId, userId, role }) => {
            const callKey = `booking-${bookingId}`;
            socket.join(callKey);

            const room = io.sockets.adapter.rooms.get(callKey);
            const roomSize = room ? room.size : 0;
            console.log(`📞 User ${userId} (${role}) joined booking ${bookingId}, room size: ${roomSize}`);

            // Store socket info
            if (!activeCalls.has(callKey)) {
                activeCalls.set(callKey, {});
            }
            const call = activeCalls.get(callKey);

            if (role === 'user') {
                call.userSocketId = socket.id;
            } else if (role === 'advisor') {
                call.advisorSocketId = socket.id;
            }

            // Notify me (the joiner) about room status
            socket.emit('room-joined', { bookingId, roomSize });
            console.log(`🏠 Sent room-joined to ${socket.id} with size ${roomSize}`);

            // Notify other peer that someone joined
            socket.to(callKey).emit('peer-joined', { bookingId, userId, role });
            console.log(`📢 Peer-joined event sent to room ${callKey}`);
        });

        // Join chat room for a booking
        socket.on('join-chat', ({ bookingId, userId, role }) => {
            const chatKey = `booking-${bookingId}`;
            socket.join(chatKey);
            console.log(`💬 User ${userId} (${role}) joined chat for booking ${bookingId}`);
        });

        // Leave chat room
        socket.on('leave-chat', ({ bookingId }) => {
            const chatKey = `booking-${bookingId}`;
            socket.leave(chatKey);
            console.log(`💬 User left chat for booking ${bookingId}`);
        });

        // Handle WebRTC signaling - single event for all signals
        socket.on('signal', ({ bookingId, signal }) => {
            const callKey = `booking-${bookingId}`;
            console.log(`📡 Signal received for booking ${bookingId}:`, {
                type: signal.type,
                hasCandidate: !!signal.candidate
            });

            // Forward signal to other peer in the room
            socket.to(callKey).emit('signal', { bookingId, signal });
            console.log(`📡 Signal forwarded to room ${callKey}`);
        });

        // Handle call rejected by advisor
        socket.on('reject-call', ({ bookingId }) => {
            const callKey = `booking-${bookingId}`;
            socket.to(callKey).emit('call-rejected', { bookingId });
            console.log(`🚫 Call rejected by advisor for booking ${bookingId}`);
        });

        // Handle call end
        socket.on('end-call', async ({ bookingId }) => {
            const callKey = `booking-${bookingId}`;
            activeCalls.delete(callKey);
            console.log(`📴 Call ended for booking ${bookingId}`);

            try {
                const { default: Booking } = await import('./models/Booking.model.js');

                // Atomic lock: findOneAndUpdate ป้องกัน race condition กับ API updateBooking
                const booking = await Booking.findOneAndUpdate(
                    {
                        _id: bookingId,
                        status: { $nin: ['completed', 'cancelled'] },
                        isAnswered: true
                    },
                    { $set: { status: 'completed', completedAt: new Date() } },
                    { new: false }
                );

                if (!booking) {
                    console.log(`ℹ️ [Socket] end-call: booking ${bookingId} already processed or not answered — skipping payment`);
                    // Still notify the other peer that call has ended
                    socket.to(callKey).emit('call-ended', { bookingId });
                    return;
                }

                // จ่ายเครดิตหมอดูให้เสร็จก่อน
                const price = Number(booking.price) || 0;
                const advisor = await Advisor.findById(booking.advisor).populate('user');
                if (advisor) {
                    advisor.earnings = (Number(advisor.earnings) || 0) + price;
                    advisor.totalSessions = (Number(advisor.totalSessions) || 0) + 1;
                    advisor.credits = (Number(advisor.credits) || 0) + price;
                    await advisor.save();

                    const { default: User } = await import('./models/User.model.js');
                    const advisorUserId = advisor.user._id || advisor.user;
                    const advisorUser = await User.findById(advisorUserId);
                    if (advisorUser) {
                        advisorUser.credits = (Number(advisorUser.credits) || 0) + price;
                        await advisorUser.save();
                        console.log(`💰 [Socket] Advisor paid: +${price} credits | new balance: ${advisorUser.credits}`);

                        // แจ้งหมอดูให้ refresh credits หลังจากจ่ายเสร็จแล้ว
                        io.to(`user-${advisorUserId}`).emit('credits-updated', {
                            userId: advisorUserId.toString(),
                            credits: advisorUser.credits
                        });
                    }

                    const { updateAdvisorRank } = await import('./services/ranking.service.js');
                    await updateAdvisorRank(advisor._id);
                }

                // emit call-ended หลังจาก payment สำเร็จแล้ว → ป้องกัน race condition กับ refreshUser
                socket.to(callKey).emit('call-ended', { bookingId });

            } catch (error) {
                console.error('❌ Error processing end-call payment:', error);
                // emit call-ended เสมอ แม้จะ error
                socket.to(callKey).emit('call-ended', { bookingId });
            }
        });

        // Handle disconnect
        socket.on('disconnect', async () => {
            console.log(`❌ Client disconnected: ${socket.id}`);

            // Clean up active calls
            for (const [callKey, call] of activeCalls.entries()) {
                if (call.userSocketId === socket.id || call.advisorSocketId === socket.id) {
                    socket.to(callKey).emit('peer-disconnected', { bookingId: callKey.replace('booking-', '') });
                    activeCalls.delete(callKey);
                }
            }

            // Clean up online advisor status
            for (const [advisorId, socketId] of onlineAdvisors.entries()) {
                if (socketId === socket.id) {
                    onlineAdvisors.delete(advisorId);
                    try {
                        await Advisor.findByIdAndUpdate(advisorId, { isOnline: false });
                        console.log(`🔴 Advisor ${advisorId} went offline (disconnected)`);
                        // Broadcast to all clients that advisor is offline
                        io.emit('advisor-status-changed', { advisorId, isOnline: false });
                    } catch (error) {
                        console.error('Error updating advisor offline status:', error);
                    }
                }
            }
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized. Call initializeSocket first.');
    }
    return io;
};

