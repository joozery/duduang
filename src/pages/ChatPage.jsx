import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { useAuth } from '../contexts/AuthContext';
import { Send, Paperclip, Smile, MoreVertical } from 'lucide-react';

export const ChatPage = () => {
    const { bookingId } = useParams();
    const { user } = useAuth();
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'advisor',
            text: 'สวัสดีค่ะ ยินดีให้คำปรึกษานะคะ',
            timestamp: new Date(Date.now() - 60000),
        },
        {
            id: 2,
            sender: 'user',
            text: 'สวัสดีครับ อยากทราบเรื่องการงานครับ',
            timestamp: new Date(Date.now() - 30000),
        },
    ]);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (!message.trim()) return;

        const newMessage = {
            id: messages.length + 1,
            sender: 'user',
            text: message,
            timestamp: new Date(),
        };

        setMessages([...messages, newMessage]);
        setMessage('');

        // Simulate advisor reply
        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: prev.length + 1,
                sender: 'advisor',
                text: 'ขอบคุณสำหรับข้อมูลนะคะ กำลังดูให้',
                timestamp: new Date(),
            }]);
        }, 2000);
    };

    return (
        <div className="h-screen flex flex-col bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar src="/advisor-avatar.jpg" fallback="หมอดู" size="md" />
                        <div>
                            <h3 className="font-bold">หมอดู อาจารย์สมชาย</h3>
                            <p className="text-sm text-green-600">● ออนไลน์</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="sm">
                        <MoreVertical className="w-5 h-5" />
                    </Button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map(msg => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex gap-2 max-w-md ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                            {msg.sender === 'advisor' && (
                                <Avatar src="/advisor-avatar.jpg" fallback="หมอดู" size="sm" />
                            )}
                            <div>
                                <div
                                    className={`px-4 py-2 rounded-2xl ${msg.sender === 'user'
                                        ? 'bg-primary-500 text-white'
                                        : 'bg-white border border-gray-200'
                                        }`}
                                >
                                    <p>{msg.text}</p>
                                </div>
                                <p className="text-xs text-gray-500 mt-1 px-2">
                                    {msg.timestamp.toLocaleTimeString('th-TH', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="bg-white border-t border-gray-200 p-4">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm">
                        <Paperclip className="w-5 h-5" />
                    </Button>
                    <Button variant="ghost" size="sm">
                        <Smile className="w-5 h-5" />
                    </Button>
                    <Input
                        placeholder="พิมพ์ข้อความ..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        className="flex-1"
                    />
                    <Button onClick={handleSend} disabled={!message.trim()}>
                        <Send className="w-5 h-5" />
                    </Button>
                </div>
            </div>
        </div>
    );
};
