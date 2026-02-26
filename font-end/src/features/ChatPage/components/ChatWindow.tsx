import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, Spin, Avatar } from 'antd';
import { SendOutlined, UserOutlined } from '@ant-design/icons';
import { CURRENT_USER_ID } from '../../../lip/Common';
import { useChatStore } from '../../../store/useChatStore';

const chatWindowStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  backgroundColor: '#fff',
  borderRadius: '0 16px 16px 0', // Bo góc phải nếu cần
  overflow: 'hidden'
};

const messageListStyle: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px', // Khoảng cách giữa các tin nhắn
  backgroundColor: '#f9f9f9' // Nền hơi xám nhẹ cho vùng chat
};

// Style bong bóng tin nhắn GỬI ĐI (Màu xanh lá)
const sentBubbleStyle: React.CSSProperties = {
  maxWidth: '65%',
  padding: '12px 18px',
  borderRadius: '18px 18px 4px 18px', // Bo tròn kiểu bubble
  lineHeight: 1.5,
  backgroundColor: '#10B981', // Màu chủ đạo mới
  color: 'white',
  alignSelf: 'flex-end',
  wordWrap: 'break-word',
  boxShadow: '0 2px 5px rgba(16, 185, 129, 0.2)'
};

// Style bong bóng tin nhắn NHẬN (Màu trắng/xám)
const receivedBubbleStyle: React.CSSProperties = {
  maxWidth: '65%',
  padding: '12px 18px',
  borderRadius: '18px 18px 18px 4px', // Bo tròn kiểu bubble
  lineHeight: 1.5,
  backgroundColor: '#FFFFFF',
  border: '1px solid #f0f0f0',
  color: '#333',
  alignSelf: 'flex-start',
  wordWrap: 'break-word',
  boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
};

interface ChatWindowProps {
  partner: { id: string; ten: string; avatar?: string };
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ partner }) => {
  const [newMessage, setNewMessage] = useState('');
  const messageListRef = useRef<HTMLDivElement>(null);

  const { currentMessages, isLoading, getMessageHistory, sendMessage } = useChatStore();

  useEffect(() => {
    if (partner.id) {
      getMessageHistory(partner.id);
    }
  }, [partner.id, getMessageHistory]);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [currentMessages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim()) return;

    const contentToSend = newMessage;
    setNewMessage('');

    const success = await sendMessage({
      receiver_id: partner.id,
      noi_dung: contentToSend
    });

    if (!success) setNewMessage(contentToSend);
  };

  return (
    <div style={chatWindowStyle}>
      {/* Header Chat */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#fff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
        zIndex: 1
      }}>
        <Avatar src={partner.avatar} icon={<UserOutlined />} size="large" />
        <div>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#2c3e50' }}>{partner.ten}</h3>
          <span style={{ fontSize: '12px', color: '#10B981', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, background: '#10B981', borderRadius: '50%' }}></span>
            Đang hoạt động
          </span>
        </div>
      </div>

      {/* Message List */}
      <div style={messageListStyle} ref={messageListRef}>
        {isLoading ? (
          <div style={{ textAlign: 'center', marginTop: 20 }}><Spin /></div>
        ) : (
          (currentMessages || []).map((msg, index) => {
            const isMe = msg.nguoi_gui_id === CURRENT_USER_ID;
            const style = isMe ? sentBubbleStyle : receivedBubbleStyle;
            return (
              <div key={msg.id || index} style={style}>
                {msg.noi_dung}
              </div>
            );
          })
        )}
      </div>

      {/* Input Area */}
      <form style={{
        display: 'flex',
        padding: '16px 24px',
        borderTop: '1px solid #f0f0f0',
        backgroundColor: '#fff',
        alignItems: 'center',
        gap: 12
      }} onSubmit={handleSendMessage}>
        <Input
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder="Nhập tin nhắn..."
          onPressEnter={handleSendMessage}
          style={{
            borderRadius: '24px',
            padding: '8px 16px',
            backgroundColor: '#f5f5f5',
            border: 'none'
          }}
          disabled={isLoading}
        />
        <Button
          type="primary"
          shape="circle"
          icon={<SendOutlined />}
          onClick={handleSendMessage}
          loading={isLoading}
          size="large"
          style={{
            backgroundColor: '#10B981', // Nút gửi màu xanh lá
            borderColor: '#10B981',
            boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)'
          }}
        />
      </form>
    </div>
  );
};