import { AxiosError } from "axios";
import { toast } from "react-toastify";
import { create } from "zustand";
import axiosInstance from "../lip/axiosInstance";
import { DonHangDto, PagedResult } from "../lip/Common";

type UserRole = 'nong_dan' | 'thuong_lai' | 'doanh_nghiep';

interface UsePostdProductsStoreProps {
    postedProducts: DonHangDto[] | null;
    getProductByUser: () => Promise<boolean | null>;
    updateOrderStatus: (
        donHangId: string,
        newTrangThai: 'xac_nhan' | 'huy' | 'dang_giao' | 'hoan_tat',
        role: UserRole
    ) => Promise<boolean>;
}

export const UsePostdProductsStore = create<UsePostdProductsStoreProps>((set, get) => ({
    postedProducts: null,

    getProductByUser: async () => {
        try {
            const res = await axiosInstance.get<PagedResult<DonHangDto>>('/api/donhang');

            if (!res) {
                toast.error("Không có dữ liệu");
                return false;
            }

            set({ postedProducts: res.data })
            return true;
        } catch (error) {
            let errorMessage = "Không thể tải danh sách sản phẩm";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data?.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
            return false;
        }
    },
    updateOrderStatus: async (donHangId, newTrangThai, role) => {
        try {
            await axiosInstance.patch(
                `/api/donhang/${donHangId}/status`,
                { newTrangThai: newTrangThai }
            );

            set((state) => {
                const currentOrders = state.postedProducts;
                if (!currentOrders) {
                    return {};
                }

                const updatedOrders = currentOrders.map(order => {
                    if (order.id === donHangId) {
                        return {
                            ...order,
                            trang_thai: newTrangThai,
                            tenTrangThai: newTrangThai === 'xac_nhan' ? 'Đã xác nhận' : 'Đã hủy'
                        };
                    }
                    return order;
                });
                return { postedProducts: updatedOrders };
            });

            return true;

        } catch (error) {
            let errorMessage = "Không thể cập nhật đơn hàng";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data?.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
            return false;
        }
    }
}));