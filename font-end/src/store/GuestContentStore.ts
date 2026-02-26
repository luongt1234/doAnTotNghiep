import { create } from "zustand";
import axiosInstance from "../lip/axiosInstance";
import { toast } from "react-toastify";
import { AxiosError } from "axios";
import { PagedResult, Product } from "../lip/Common";


interface CommandPayload {
    sanPhamDangId: string;
    soLuong: number;
    giaDeNghi: number;
    phuongThucNhanHang: string;
    ghiChu: string | null;
}


interface GuestContentState {
    lengCurrentProduct: number;
    listProduct: Product[];
    // product: Product | null;
    getListProduct: (pageNumber: number) => Promise<void>;
    getDetailProduct: (id: string) => Promise<Product | null>;
    createProduct: (product: Product) => Promise<boolean>;
    getListProductByUser: (pageNumber: number, pageSize: number) => Promise<boolean>;
    createPurchaseRequest: (commandPayload: CommandPayload) => Promise<boolean>;
    totalCount: number;
    setNoneListProduct: () => void;
}

export const useGuestContentStore = create<GuestContentState>((set, get) => ({
    totalCount: 0,
    lengCurrentProduct: 0,
    product: null,
    listProduct: [],
    setNoneListProduct: () => {
        set({
            listProduct: [],
            lengCurrentProduct: 0
        });
    },
    getListProduct: async (pageNumber: number) => {
        try {
            const res = await axiosInstance.get<PagedResult<Product>>(`/api/sanphamdang/product?pageNumber=${pageNumber}&pageSize=10`);

            const oldList = get().listProduct;
            const data = res.data ?? [];
            const newList = [...oldList, ...data];

            set({
                listProduct: newList,
                lengCurrentProduct: newList.length,
                totalCount: res.totalCount,
            });

        } catch (error) {
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
        }
    },

    getDetailProduct: async (id: string) => {
        try {
            const res = await axiosInstance.get<PagedResult<Product>>(`/api/sanphamdang/${id}`);
            const productDetail = res.data[0];
            if (!productDetail) {
                toast.error("Sản phẩm không tồn tại");
                return null;
            }
            return productDetail;
        } catch (error) {
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
            return null;
        }
    },
    createProduct: async (product: Product) => {
        try {
            const fileList = product.hinh_anh_dang;

            if (!fileList || fileList.length === 0) {
                toast.error("Vui lòng tải lên hình ảnh!");
                return false;
            }

            const formData = new FormData();

            formData.append("spc_id", product.spc_id?.toString() ?? "");
            formData.append("gia", product.gia?.toString() ?? "0");
            formData.append("so_luong", product.so_luong?.toString() ?? "1");
            formData.append("tinh_trang", product.tinh_trang || "con_hang");
            formData.append("chat_luong_id", product.chat_luong_id?.toString() ?? "");
            formData.append("ten_san_pham", product.ten_san_pham);

            // ✅ ĐÚNG - Lấy file gốc từ originFileObj
            const file = fileList[0].originFileObj;
            if (!file) {
                toast.error("Không tìm thấy file gốc!");
                return false;
            }
            formData.append("hinh_anh", file);

            // Thêm các field khác nếu cần
            if (product.mo_ta) {
                formData.append("mo_ta", product.mo_ta);
            }

            await axiosInstance.post("/api/sanphamdang", formData);

            toast.success("Đăng sản phẩm thành công!");
            // get().getListProduct();

            return true;
        } catch (error) {
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
            return false;
        }
    },
    getListProductByUser: async (pageNumber: number, pageSize: number) => {
        try {
            const res = await axiosInstance.get<PagedResult<Product>>(`/api/sanphamdang/user?pageNumber=${pageNumber}&pageSize=${pageSize}`);
            set({
                listProduct: res.data,
                lengCurrentProduct: res.data.length // Cập nhật độ dài mảng
            });
            return true;
        } catch (error) {
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
            return false;
        }
    },
    createPurchaseRequest: async (commandPayload: CommandPayload) => {
        try {
            const request = {
                spd_id: commandPayload.sanPhamDangId,
                so_luong: commandPayload.soLuong,
                phuong_thuc_nhan_hang: commandPayload.phuongThucNhanHang,
                ghi_chu_mua: commandPayload.ghiChu,
                gia: commandPayload.giaDeNghi
            }
            const res = await axiosInstance.post('/api/sanphamdang/sendrequest', request);
            return true;
        } catch (error) {
            let errorMessage = "Something went wrong";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
            return false;
        }
    }
}));