import React, { useState, useEffect } from 'react';
import {
    Modal,
    Form,
    Input,
    Select,
    Upload,
    Row,
    Col,
    message,
    TreeSelect
} from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useGuestContentStore } from '../../../store/useCatalogStore';
import { useGeneralProductStore } from '../../../store/useGeneralProductStore';
import { Product } from '../../../lip/Common';

const { TextArea } = Input;

interface CreateTraceLogModalProps {
    visible: boolean;
    onCancel: () => void;
    onSuccess: () => void;
    // Không cần prop product vì đây luôn là tạo mới
    product: Product | null;
    setProduct?: any;
}

const CreateTraceLogModal: React.FC<CreateTraceLogModalProps> = ({ visible, onCancel, onSuccess, product, setProduct }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const { getAllSanPhamChung, treeData } = useGeneralProductStore();
    const getCatalogByMa = useGuestContentStore(state => state.getCatalogByMa);
    const danhMucCache = useGuestContentStore(state => state.danhMucCache);

    // State lưu đơn vị tính để hiển thị readonly
    const [currentUnitName, setCurrentUnitName] = useState<string>("");

    useEffect(() => {
        if (visible) {
            form.resetFields();
            // Set giá trị mặc định bắt buộc
            form.setFieldsValue({
                gia: 0,
                so_luong: 0
            });
            setCurrentUnitName("");

            const fetchCatalogs = async () => {
                await getCatalogByMa("DON_VI_TINH");
                await getCatalogByMa("CHAT_LUONG");
            };
            getAllSanPhamChung();
            fetchCatalogs();
        }
    }, [visible, getCatalogByMa, getAllSanPhamChung, form]);

    const donViTinhList = danhMucCache["DON_VI_TINH"] || [];
    const loaiSanPhamList = danhMucCache["CHAT_LUONG"] || [];

    // Hàm tìm node trong treeData
    const findNodeByValue = (nodes: any[] = [], value: string): any | null => {
        for (const node of nodes) {
            if (node.value === value || node.key === value) {
                return node;
            }
            if (node.children && node.children.length) {
                const found = findNodeByValue(node.children, value);
                if (found) return found;
            }
        }
        return null;
    };

    const handleOnChangeLoaiSanPham = (value: string) => {
        const node = findNodeByValue(treeData, value);
        const donViId = node?.donViId ?? node?.data?.donViId ?? null;

        // Reset đơn vị hiển thị
        setCurrentUnitName("");
        form.setFieldsValue({ don_vi: undefined });

        setTimeout(() => {
            if (donViId) {
                const matchingUnits = donViTinhList.filter((item: any) => item.id === donViId);
                if (matchingUnits.length > 0) {
                    // Set ID vào form để gửi đi
                    form.setFieldsValue({ don_vi: matchingUnits[0].id });
                    // Set tên để hiển thị UI
                    setCurrentUnitName(matchingUnits[0].tenHienThi);
                }
            }
        }, 0);
    };

    const handleOk = () => {
        form.validateFields()
            .then(values => {
                setLoading(true);
                console.log('Dữ liệu tạo lô (Giá=0, SL=0):', values);

                // Giả lập API call
                // Ở đây bạn sẽ gọi API tạo sản phẩm như bình thường
                // Backend sẽ nhận gia=0, so_luong=0
                setTimeout(() => {
                    setLoading(false);
                    form.resetFields();
                    onSuccess();
                    message.success('Tạo lô hàng thành công! Vui lòng vào "Nhật ký" để cập nhật quy trình.');
                }, 1000);
            })
            .catch(info => {
                console.log('Validate Failed:', info);
                message.error('Vui lòng kiểm tra lại thông tin!');
            });
    };

    const normFile = (e: any) => {
        if (Array.isArray(e)) return e;
        return e && e.fileList;
    };

    return (
        <Modal
            title="Khởi tạo Lô Hàng Mới (Chưa mở bán)"
            visible={visible}
            onOk={handleOk}
            onCancel={onCancel}
            confirmLoading={loading}
            width={700}
            okText="Tạo Lô"
            cancelText="Hủy"
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={{
                    gia: 0, 
                    so_luong: 0
                }}
                onValuesChange={(changedValues, allValues) => {
                    if (setProduct) {
                        setProduct((prev: any) => ({
                            ...prev,
                            ...allValues
                        }));
                    }
                }}
            >
                {/* Các trường ẩn bắt buộc */}
                <Form.Item name="gia" hidden><Input /></Form.Item>
                <Form.Item name="so_luong" hidden><Input /></Form.Item>
                <Form.Item name="don_vi" hidden><Input /></Form.Item>

                <Row gutter={24}>
                    <Col span={24}>
                        <Form.Item
                            name="ten_san_pham"
                            label="Tên Lô Hàng / Sản Phẩm"
                            rules={[{ required: true, message: 'Vui lòng nhập tên lô hàng!' }]}
                        >
                            <Input placeholder="Ví dụ: Lô Sầu riêng Ri6 - Vườn A - Tháng 11" />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item
                            name="spc_id"
                            label="Loại sản phẩm gốc"
                            rules={[{ required: true, message: 'Vui lòng chọn loại sản phẩm!' }]}
                        >
                            <TreeSelect
                                style={{ width: "100%" }}
                                dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                                placeholder="Chọn sản phẩm gốc"
                                allowClear
                                treeDefaultExpandAll
                                treeData={treeData}
                                onChange={handleOnChangeLoaiSanPham}
                            />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item label="Đơn vị tính (Tự động)">
                            <Input value={currentUnitName} disabled placeholder="Chọn loại sản phẩm trước" />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Form.Item name="chat_luong_id" label="Tiêu chuẩn chất lượng dự kiến">
                            <Select
                                placeholder="Chọn tiêu chuẩn (VietGAP, GlobalGAP...)"
                                options={loaiSanPhamList.map((item) => ({
                                    label: item.tenHienThi,
                                    value: item.id,
                                }))}
                            />
                        </Form.Item>
                    </Col>

                    <Col span={24}>
                        <Form.Item name="mo_ta" label="Mô tả lô hàng">
                            <TextArea rows={3} placeholder="Mô tả về vị trí vườn, ngày bắt đầu gieo trồng..." />
                        </Form.Item>
                    </Col>

                    <Col span={24}>
                        <Form.Item
                            name="hinh_anh_dang"
                            label="Hình ảnh đại diện lô hàng"
                            valuePropName="fileList"
                            getValueFromEvent={normFile}
                        >
                            <Upload.Dragger
                                name="file"
                                listType="picture"
                                beforeUpload={() => false}
                                maxCount={1}
                                height={120}
                            >
                                <p className="ant-upload-drag-icon"><InboxOutlined /></p>
                                <p className="ant-upload-text">Nhấn hoặc kéo ảnh vào đây</p>
                            </Upload.Dragger>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Modal>
    );
};

export default CreateTraceLogModal;