import React, { useState, useEffect } from 'react';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { ConversationList } from '../components/ConversationList';
import { ChatWindow } from '../components/ChatWindow';
import { ConversationDto, CURRENT_USER_ID } from '../../../lip/Common';
import { useChatStore } from '../../../store/useChatStore';
import { useApp } from '../../../hooks/AppContext';
import { Empty } from 'antd'; // Import Empty UI

const ChatPage: React.FC = () => {
    const { targetChatUser, setTargetChatUser } = useApp();

    const [connection, setConnection] = useState<HubConnection | null>(null);
    const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);

    const {
        conversations,
        getConversations,
        receiveMessageRealtime,
        addConversation
    } = useChatStore();

    useEffect(() => {
        getConversations();
    }, [getConversations]);

    // Logic start chat từ trang sản phẩm (giữ nguyên)
    useEffect(() => {
        if (targetChatUser) {
            const { id, name, avatar } = targetChatUser;
            const existingConv = conversations.find(c => c.partnerId === id);

            if (existingConv) {
                setSelectedPartnerId(id);
            } else {
                const newTempConv: ConversationDto = {
                    partnerId: id,
                    partnerName: name,
                    partnerAvatar: avatar,
                    lastMessage: '',
                    unreadCount: 0
                };
                addConversation(newTempConv);
                setSelectedPartnerId(id);
            }
            setTargetChatUser(null);
        }
    }, [targetChatUser, conversations, addConversation, setTargetChatUser]);

    // SignalR logic (giữ nguyên)
    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        if (!token) return;

        const newConnection = new HubConnectionBuilder()
            .withUrl("http://localhost:5042/hub/chat", { accessTokenFactory: () => token })
            .withAutomaticReconnect()
            .configureLogging(LogLevel.Information)
            .build();

        setConnection(newConnection);
    }, []);

    useEffect(() => {
        if (!targetChatUser && conversations.length > 0 && selectedPartnerId === null) {
            setSelectedPartnerId(conversations[0].partnerId);
        }
    }, [conversations, selectedPartnerId, targetChatUser]);

    useEffect(() => {
        if (connection) {
            connection.start()
                .then(() => {
                    console.log('SignalR Connected');
                    connection.on('ReceiveMessage', (message) => {
                        receiveMessageRealtime(message, CURRENT_USER_ID);
                    });
                })
                .catch(e => console.error('Connection failed: ', e));

            return () => {
                connection.off('ReceiveMessage');
                connection.stop();
            };
        }
    }, [connection, receiveMessageRealtime]);

    const selectedConversation = conversations.find(c => c.partnerId === selectedPartnerId);

    const selectedPartnerObj = selectedConversation ? {
        id: selectedConversation.partnerId,
        ten: selectedConversation.partnerName,
        avatar: selectedConversation.partnerAvatar
    } : null;

    // --- STYLE ĐƯỢC CẬP NHẬT ---
    return (
        // Wrapper chính: có background xám nhạt để làm nổi bật khung chat trắng
        <div style={{
            height: 'calc(100vh - 80px)', // Trừ đi Header 80px
            display: 'flex',
            justifyContent: 'center',
            // padding: '20px',
            // backgroundColor: '#F3F4F6' // Nền tổng thể xám nhạt
        }}>
            {/* Khung chat chính: Bo tròn, đổ bóng */}
            <div style={{
                display: 'flex',
                width: '100%',
                maxWidth: '1200px', // Giới hạn chiều rộng cho đẹp
                backgroundColor: '#fff',
                borderRadius: '16px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                overflow: 'hidden' // Để bo góc không bị con đè lên
            }}>
                {/* Sidebar Trái */}
                <div style={{
                    width: '320px',
                    borderRight: '1px solid #f0f0f0',
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: '#fff'
                }}>
                    <ConversationList
                        conversations={conversations}
                        selectedPartnerId={selectedPartnerId}
                        onSelectConversation={(id) => setSelectedPartnerId(id)}
                    />
                </div>

                {/* Nội dung Chat Phải */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {selectedPartnerObj ? (
                        <ChatWindow partner={selectedPartnerObj} />
                    ) : (
                        <div style={{
                            padding: 24,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            flexDirection: 'column',
                            color: '#999'
                        }}>
                            <Empty description="Chọn một cuộc hội thoại để bắt đầu nhắn tin" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatPage;