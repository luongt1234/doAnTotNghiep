import { create } from "zustand";
import axiosInstance from "../lip/axiosInstance";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { ConversationDto, PagedResult, TinNhanDto } from "../lip/Common";
import dayjs, { Dayjs } from 'dayjs';

interface SendMessagePayload {
    receiver_id: string;
    noi_dung: string;
}

interface ChatState {
    conversations: ConversationDto[];
    currentMessages: TinNhanDto[];
    isLoading: boolean;
    selectedPartnerId: string | null;
    tempConversation: ConversationDto | null; // [MỚI] Lưu trữ hội thoại tạm
    getConversations: () => Promise<void>;
    getMessageHistory: (partnerId: string, pageNumber?: number, pageSize?: number) => Promise<void>;
    sendMessage: (payload: SendMessagePayload) => Promise<TinNhanDto[] | null>;
    receiveMessageRealtime: (message: TinNhanDto, currentUserId: string) => void;
    setSelectedPartnerId: (partnerId: string | null) => void;
    addConversation: (conv: ConversationDto) => void;
}

const handleError = (error: unknown) => {
    let errorMessage = "Lỗi không xác định đã xảy ra";
    if (error instanceof AxiosError && error.response) {
        errorMessage = error.response.data.message || error.message;
    } else if (error instanceof Error) {
        errorMessage = error.message;
    }
    toast.error(errorMessage);
};

const updateConversationsOnSend = (
    currentConversations: ConversationDto[],
    newMessage: TinNhanDto[]
): ConversationDto[] => {
    const message = newMessage[0];
    const partnerId = message.nguoi_nhan_id;

    const newConvoData: ConversationDto = {
        partnerId: partnerId,
        partnerName: message.ten_nguoi_nhan || 'N/A',
        lastMessage: message.noi_dung,
        lastMessageTime: dayjs(message.thoi_gian),
        unreadCount: 0,
    };

    const existingIndex = currentConversations.findIndex(c => c.partnerId === partnerId);

    let updatedList = [...currentConversations];
    let finalConvo: ConversationDto;

    if (existingIndex > -1) {
        const existingConvo = updatedList[existingIndex];
        updatedList.splice(existingIndex, 1);
        finalConvo = { ...existingConvo, ...newConvoData };
    } else {
        finalConvo = newConvoData;
    }

    updatedList.unshift(finalConvo);
    return updatedList;
};

export const useChatStore = create<ChatState>((set, get) => ({
    conversations: [],
    currentMessages: [],
    isLoading: false,
    selectedPartnerId: null,
    tempConversation: null, // [MỚI] Khởi tạo

    getConversations: async () => {
        try {
            const res = await axiosInstance.get<PagedResult<ConversationDto>>("/api/message/conversations");
            let apiConversations = res ? res.data : [];

            // [FIX QUAN TRỌNG]: Trước khi set state, kiểm tra xem có tempConversation không
            // Nếu có và nó chưa tồn tại trong list API trả về -> Merge nó vào đầu list
            const { tempConversation } = get();
            if (tempConversation) {
                const exists = apiConversations.some(c => c.partnerId === tempConversation.partnerId);
                if (!exists) {
                    apiConversations = [tempConversation, ...apiConversations];
                }
            }

            set({ conversations: apiConversations });
        } catch (error) {
            handleError(error);
        }
    },

    getMessageHistory: async (receiver_id: string, pageNumber: number = 1, pageSize: number = 20) => {
        set({ isLoading: true, selectedPartnerId: receiver_id });
        try {
            const res = await axiosInstance.get<PagedResult<TinNhanDto>>("/api/message", {
                params: {
                    receiver_id: receiver_id,
                    pageNumber: pageNumber,
                    pageSize: pageSize
                }
            });

            if (res) {
                const listMessage = [...res.data];
                set({
                    currentMessages: listMessage.reverse(),
                    isLoading: false
                });
            } else {
                set({ currentMessages: [], isLoading: false });
            }

        } catch (error) {
            set({ isLoading: false });
            handleError(error);
        }
    },

    sendMessage: async (payload: SendMessagePayload) => {
        try {
            const res = await axiosInstance.post<PagedResult<TinNhanDto>>("/api/message", {
                receiver_id: payload.receiver_id,
                noi_dung: payload.noi_dung
            });

            const newMessage = res.data;

            // [FIX]: Khi gửi tin nhắn thành công, hội thoại tạm đã trở thành thật -> Xóa tempConversation
            set(state => ({
                currentMessages: [...state.currentMessages, newMessage[0]],
                conversations: updateConversationsOnSend(state.conversations, newMessage),
                tempConversation: null // Reset temp vì giờ nó đã có trong DB
            }));

            return res.data;

        } catch (error) {
            handleError(error);
            return null;
        }
    },

    receiveMessageRealtime: (message: TinNhanDto, currentUserId: string) => {
        // ... (Giữ nguyên logic cũ)
        const state = get();
        const partnerIdInMessage = message.nguoi_gui_id === currentUserId
            ? message.nguoi_nhan_id
            : message.nguoi_gui_id;

        const isCurrentConversationOpen = state.selectedPartnerId === partnerIdInMessage;

        if (isCurrentConversationOpen) {
            set({ currentMessages: [...state.currentMessages, message] });
        }

        const newList = [...state.conversations];
        const index = newList.findIndex(c => c.partnerId === partnerIdInMessage);

        if (index > -1) {
            const existingConvo = newList[index];
            const shouldIncreaseUnread = message.nguoi_gui_id !== currentUserId && !isCurrentConversationOpen;

            newList[index] = {
                ...existingConvo,
                lastMessage: message.noi_dung,
                lastMessageTime: dayjs(message.thoi_gian),
                unreadCount: shouldIncreaseUnread ? existingConvo.unreadCount + 1 : existingConvo.unreadCount
            };

            const item = newList.splice(index, 1)[0];
            newList.unshift(item);
        } else {
            newList.unshift({
                partnerId: partnerIdInMessage,
                partnerName: message.nguoi_gui_id === currentUserId
                    ? message.ten_nguoi_nhan || 'N/A'
                    : message.ten_nguoi_gui || 'N/A',
                lastMessage: message.noi_dung,
                lastMessageTime: dayjs(message.thoi_gian),
                unreadCount: message.nguoi_gui_id !== currentUserId ? 1 : 0
            });
        }

        set({ conversations: newList });
    },

    setSelectedPartnerId: (partnerId: string | null) => {
        set({ selectedPartnerId: partnerId });
    },

    addConversation: (newConv) => set((state) => {
        // Kiểm tra xem đã có trong list chưa
        if (state.conversations.some(c => c.partnerId === newConv.partnerId)) {
            // Nếu có rồi thì thôi, nhưng có thể cần update selectedId ở component
            return state;
        }

        // [FIX]: Lưu vào cả tempConversation để survive qua lần fetch API
        return {
            tempConversation: newConv,
            conversations: [newConv, ...state.conversations]
        };
    }),
}));