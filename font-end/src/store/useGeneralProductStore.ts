import { create } from "zustand";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import axiosInstance from "../lip/axiosInstance";
import { PagedResult, SanPhamChung, TreeNodeData } from "../lip/Common";

interface GeneralProductStore {
    listSanPhamChung: SanPhamChung[];
    treeData: TreeNodeData[];

    // Actions
    getAllSanPhamChung: () => Promise<void>;
    convertToTreeData: (data: SanPhamChung[]) => TreeNodeData[];
}

export const useGeneralProductStore = create<GeneralProductStore>((set, get) => ({
    listSanPhamChung: [],
    treeData: [],

    getAllSanPhamChung: async () => {
        try {
            const res = await axiosInstance.get<PagedResult<SanPhamChung>>("/api/sanphamchung");
            const data = res.data;

            if (!data || data.length === 0) {
                toast.warn("Không có sản phẩm chung nào!");
                set({ listSanPhamChung: [], treeData: [] });
                return;
            }

            const treeData = get().convertToTreeData(data);

            set({ listSanPhamChung: data, treeData });
        } catch (error) {
            let errorMessage = "Không thể tải danh sách sản phẩm chung";
            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data?.message || error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            toast.error(errorMessage);
        }
    },

    convertToTreeData: (data: SanPhamChung[]): TreeNodeData[] => {
        const buildTree = (items: SanPhamChung[]): TreeNodeData[] =>
            items.map((item) => ({
                title: item.ten_san_pham,
                value: item.id,
                key: item.id,
                donViId: item.don_vi_id,
                children: item.sanPhamCons ? buildTree(item.sanPhamCons) : [],
            }));

        return buildTree(data);
    },
}));
