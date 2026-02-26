import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { create } from 'zustand';
import axiosInstance from '../lip/axiosInstance';
import { PagedResult } from '../lip/Common';

// Interface DanhMuc giữ nguyên
interface DanhMuc {
    id: string;
    tenHienThi: string;
    maGiaTri: string;
    loai: string;
    thuTu: number;
}

interface useGuestContentStoreProps {
    danhMucCache: Record<string, DanhMuc[]>;
    getCatalogByMa: (ma: string) => Promise<void>;
}

export const useGuestContentStore = create<useGuestContentStoreProps>((set, get) => ({
    danhMucCache: {},

    getCatalogByMa: async (ma: string) => {
        // Nếu đã có trong cache thì không gọi API nữa
        if (get().danhMucCache[ma]) {
            return;
        }

        try {
            const res = await axiosInstance.get<PagedResult<DanhMuc>>(`/api/danhMuc/${ma}`);
            const data = res.data;

            if (!data || data.length <= 0) {
                // toast.error(`Không có danh mục nào cho: ${ma}`);
                return;
            }

            set(state => ({
                danhMucCache: {
                    ...state.danhMucCache,
                    [ma]: data
                }
            }));

        } catch (error) {
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
        }
    }
}));