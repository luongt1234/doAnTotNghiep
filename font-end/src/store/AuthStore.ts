import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import axiosInstance from '../lip/axiosInstance';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';

// Interface
interface VaiTro {
    id: string;
    loai: string;
    maGiaTri: string;
    tenHienThi: string;
    thuTu: number;
}

interface User {
    id: string;
    hoTen: string;
    email: string;
    token: string;
    soDienThoai: string;
    vaiTro: VaiTro;
    diemUyTin: number;
}

interface AuthStore {
    user: User | null;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => boolean;
    checkAuth: () => Promise<boolean>;
    setNoneUser: () => void;
}

const setAuthToken = (token: string | null) => {
    if (token) {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        localStorage.setItem('accessToken', token);
    } else {
        delete axiosInstance.defaults.headers.common['Authorization'];
        localStorage.removeItem('accessToken');
    }
};

export const useAuthStore = create<AuthStore>()(
    persist(
        (set) => ({
            user: null,

            setNoneUser: () => set({ user: null }),

            login: async (email: string, password: string) => {
                try {
                    if (!email?.trim() || !password?.trim()) {
                        toast.warning("Điền đầy đủ thông tin");
                        return false;
                    }

                    const res = await axiosInstance.post("/api/auth/login", {
                        Email: email,
                        Password: password,
                    });

                    const result = res.data[0];
                    const userData: User = {
                        id: result.userId,
                        hoTen: result.hoVaTen,
                        email: result.email,
                        token: result.token,
                        soDienThoai: result.soDienThoai,
                        vaiTro: {
                            id: result.vaiTro.id,
                            loai: result.vaiTro.loai,
                            maGiaTri: result.vaiTro.maGiaTri,
                            tenHienThi: result.vaiTro.tenHienThi,
                            thuTu: result.vaiTro.thuTu,
                        },
                        diemUyTin: result.diemUyTin || 0,
                    };

                    set({ user: userData });
                    localStorage.setItem("role", userData.vaiTro.maGiaTri);
                    setAuthToken(userData.token);
                    toast.success("Đăng nhập thành công!");
                    return true;
                } catch (error) {
                    let errorMessage = "Đã xảy ra lỗi";
                    if (error instanceof AxiosError && error.response) {
                        errorMessage = error.response.data.message || error.message;
                    } else if (error instanceof Error) {
                        errorMessage = error.message;
                    }
                    toast.error(errorMessage);
                    return false;
                }
            },

            logout: () => {
                set({ user: null });
                setAuthToken(null);
                localStorage.removeItem("role");
                return true;
            },

            checkAuth: async () => {
                const token = localStorage.getItem('accessToken');
                if (!token) return false;

                try {
                    setAuthToken(token);
                    const res = await axiosInstance.get('/api/auth/me');
                    const result = res.data;
                    const userData: User = {
                        id: result.userId,
                        hoTen: result.hoVaTen,
                        email: result.email,
                        token,
                        soDienThoai: result.soDienThoai,
                        vaiTro: result.vaiTro,
                        diemUyTin: result.diemUyTin || 0,
                    };

                    localStorage.setItem("role", userData.vaiTro.maGiaTri);

                    set({ user: userData });
                    return true;
                } catch (error) {
                    set({ user: null });
                    setAuthToken(null);
                    console.error("Auth check failed:", error);
                    return false;
                }
            },
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ user: state.user }),
        }
    )
);
