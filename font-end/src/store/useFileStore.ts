import { create } from "zustand";
import axiosInstance from "../lip/axiosInstance";
import { AxiosError } from "axios";
import { toast } from "react-toastify";

interface useFileStoreProps {
    imageUrl: string | null;
    loading: boolean;
    error: string | null;
    saveImage: (file: File) => Promise<string | undefined>;
    clearUrl: () => void;
}

export const useFileStore = create<useFileStoreProps>((set) => ({
    imageUrl: null,
    loading: false,
    error: null,

    saveImage: async (file: File) => {
        set({ loading: true, error: null });

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await axiosInstance.post("/api/file/saveimage", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            console.log('API response:', res.data); // ✅ Log để check format

            const data = res.data?.data?.[0];

            if (!data || typeof data !== 'string') { // ✅ Kiểm tra typeof
                throw new Error("Upload file thất bại: Data không phải string hoặc không tồn tại.");
            }

            set({ imageUrl: data, loading: false });
            return data;
        } catch (error: any) {
            set({ error: error.message || 'Đã xảy ra lỗi', loading: false });
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
        }
    },


    clearUrl: () => {
        set({ imageUrl: null, error: null });
    },
}));