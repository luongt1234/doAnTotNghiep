import React from 'react';
import { Avatar, Badge } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { ConversationDto } from '../../../lip/Common';

const conversationListStyle: React.CSSProperties = {
    padding: '16px',
    height: '100%'
};

const convoItemBaseStyle: React.CSSProperties = {
    padding: '12px',
    borderRadius: '12px', // Bo tròn mềm mại hơn
    cursor: 'pointer',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    transition: 'all 0.2s ease'
};

// Item được chọn: Nền xanh mint nhạt, border xanh lá nhẹ
const convoItemSelectedStyle: React.CSSProperties = {
    ...convoItemBaseStyle,
    backgroundColor: '#F0FDF4',
    border: '1px solid #d9f7be'
};

interface ConversationListProps {
    conversations: ConversationDto[];
    selectedPartnerId: string | null;
    onSelectConversation: (partnerId: string) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
    conversations,
    selectedPartnerId,
    onSelectConversation,
}) => {
    return (
        <div style={conversationListStyle}>
            <h2 style={{
                paddingLeft: '4px',
                marginBottom: '20px',
                color: '#10B981', // Tiêu đề xanh lá
                fontSize: '20px',
                fontWeight: 700
            }}>
                Tin nhắn
            </h2>

            {(conversations || []).map(convo => {
                const isSelected = convo.partnerId === selectedPartnerId;
                const style = isSelected ? convoItemSelectedStyle : convoItemBaseStyle;

                return (
                    <div
                        key={convo.partnerId}
                        style={style}
                        onClick={() => onSelectConversation(convo.partnerId)}
                        onMouseEnter={e => {
                            if (!isSelected) (e.currentTarget as HTMLDivElement).style.backgroundColor = '#fafafa';
                        }}
                        onMouseLeave={e => {
                            if (!isSelected) (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent';
                        }}
                    >
                        <Badge count={convo.unreadCount} size="small" offset={[-5, 5]}>
                            <Avatar
                                size={48}
                                src={convo.partnerAvatar}
                                icon={<UserOutlined />}
                                style={{ backgroundColor: isSelected ? '#10B981' : '#ccc' }}
                            />
                        </Badge>

                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span style={{ fontWeight: 600, color: '#333', fontSize: '15px' }}>
                                    {convo.partnerName}
                                </span>
                                {/* Có thể thêm thời gian tin nhắn cuối ở đây nếu có */}
                            </div>
                            <div style={{
                                fontSize: '13px',
                                color: isSelected ? '#10B981' : '#888', // Text active màu xanh
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                fontWeight: convo.unreadCount > 0 ? 600 : 400
                            }}>
                                {convo.lastMessage || "Bắt đầu cuộc trò chuyện..."}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};