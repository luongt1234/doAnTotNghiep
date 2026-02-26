import React, { useState, useEffect } from 'react';
import {
    Modal,
    Form,
    Input,
    Button,
    Select,
    InputNumber,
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

const { Option } = Select;
const { TextArea } = Input;

interface CreateProductModalProps {
    visible: boolean;
    onCancel: () => void;
    onSuccess: () => void;
    product?: Product | null;
    setProduct?: any;
}

const CreateProductModal: React.FC<CreateProductModalProps> = ({ visible, onCancel, onSuccess, product, setProduct }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [unitValue, setUnitValue] = useState<any>({
        value: "",
        label: ""
    })
    const { getAllSanPhamChung, treeData } = useGeneralProductStore();
    const getCatalogByMa = useGuestContentStore(state => state.getCatalogByMa);
    const danhMucCache = useGuestContentStore(state => state.danhMucCache);

    const [selectedTreeNode, setSelectedTreeNode] = useState<any | null>(null);

    useEffect(() => {
        if (visible) {
            if (product) {
                form.setFieldsValue(product);
                if (product.spc_id) {
                    handleOnChangeLoaiSanPham(product.spc_id);
                    if (product.don_vi) {
                        form.setFieldValue('don_vi', product.don_vi);
                    }
                }
            } else {
                form.resetFields();
            }
        }
    }, [visible, product, form]);

    // Hàm đệ quy tìm node theo value trong treeData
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
        setSelectedTreeNode(node);

        const donViId = node?.donViId ?? node?.data?.donViId ?? null;

        form.setFieldsValue({ don_vi: undefined });
        setTimeout(() => {
            if (donViId) {
                const matchingUnits = donViTinhList.filter((item: any) => item.id === donViId);

                if (matchingUnits.length > 0) {
                    form.setFieldsValue({ don_vi: matchingUnits[0].id });
                    console.log('✅ Set don_vi:', matchingUnits[0].id);
                }
            }
        }, 0);
    };

    const donViTinhList = danhMucCache["DON_VI_TINH"] || [];
    const loaiSanPhamList = danhMucCache["CHAT_LUONG"] || [];

    useEffect(() => {
        if (visible) {
            const fetchCatalogs = async () => {
                await getCatalogByMa("DON_VI_TINH");
                await getCatalogByMa("CHAT_LUONG");
            };
            getAllSanPhamChung();
            fetchCatalogs();
        }
    }, [visible, getCatalogByMa, getAllSanPhamChung]);

    const handleOk = () => {
        form.validateFields() // Kiểm tra form hợp lệ
            .then(values => {
                setLoading(true);

                console.log('Dữ liệu form (từ Modal):', values);

                setTimeout(() => {
                    setLoading(false);
                    form.resetFields();
                    onSuccess();
                }, 1000);
            })
            .catch(info => {
                console.log('Validate Failed:', info);
                message.error('Vui lòng kiểm tra lại thông tin!');
            });
    };

    const handleCancelInternal = () => {
        form.resetFields();
        onCancel();
    };

    // const handleOnChangeLoaiSanPham = (value: string) => {
    //     debugger
    //     const selected = donViTinhList.find((x: any) => x.id === value);
    //     if (selected) {
    //         form.setFieldValue("don_vi", selected.id);
    //     }
    // };

    // Helper cho Upload
    const normFile = (e: any) => {
        if (Array.isArray(e)) return e;
        return e && e.fileList;
    };

    return (
        // 5. Component chỉ return ModalF
        <Modal
            title="Thêm mới sản phẩm"
            visible={visible} // Nhận `visible` từ props
            onOk={handleOk} // Gắn hàm submit nội bộ
            onCancel={handleCancelInternal} // Gắn hàm hủy nội bộ
            confirmLoading={loading}
            width={800}
            bodyStyle={{ maxHeight: '70vh', overflowY: 'auto' }}
        >
            {/* Form được đặt bên trong Modal */}
            <Form
                form={form}
                layout="vertical"
                onValuesChange={(changedValues, allValues) => {
                    if (setProduct) {
                        setProduct((prev: any) => ({
                            ...prev,
                            ...allValues
                        }));
                    }
                }}
            >
                <Row gutter={24}>
                    {/* Cột 1: Thông tin cơ bản */}
                    <Col span={12}>
                        <Form.Item
                            name="ten_san_pham"
                            label="Tên sản phẩm"
                            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
                        >
                            <Input placeholder="Ví dụ: Sầu riêng Ri6" />
                        </Form.Item>

                        <Form.Item
                            name="spc_id"
                            label="Loại sản phẩm"
                            rules={[{ required: true, message: 'Vui lòng chọn loại sản phẩm!' }]}
                        >
                            <TreeSelect
                                style={{ width: "100%" }}
                                // value={value}
                                dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                                placeholder="Chọn sản phẩm chung"
                                allowClear
                                treeDefaultExpandAll
                                treeData={treeData}
                                onChange={handleOnChangeLoaiSanPham}
                            // onChange={(val) => setValue(val)}
                            />
                        </Form.Item>

                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="so_luong" label="Số lượng" rules={[{ required: true }]}>
                                    <InputNumber min={1} style={{ width: '100%' }} />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="don_vi" label="Đơn vị tính">
                                    <Select
                                        placeholder="Chọn đơn vị"
                                        disabled
                                        options={donViTinhList.map((item: any) => ({
                                            label: item.tenHienThi,
                                            value: item.id
                                        }))}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item name="gia" label="Giá bán (trên 1 đơn vị)" rules={[{ required: true }]}>
                            <InputNumber
                                min={1000}
                                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                addonAfter="VNĐ"
                                style={{ width: '100%' }}
                            />
                        </Form.Item>
                    </Col>

                    {/* Cột 2: Chi tiết và Hình ảnh */}
                    <Col span={12}>
                        <Form.Item name="chat_luong_id" label="Chất lượng" rules={[{ required: true }]}>
                            <Select
                                placeholder="Chọn tiêu chuẩn chất lượng"
                                options={loaiSanPhamList.map((item) => ({
                                    label: item.tenHienThi,
                                    value: item.id,
                                }))}
                            />
                        </Form.Item>

                        <Form.Item name="mo_ta" label="Mô tả chi tiết">
                            <TextArea rows={4} placeholder="Mô tả thêm về sản phẩm..." />
                        </Form.Item>

                        <Form.Item
                            name="hinh_anh_dang"
                            label="Hình ảnh sản phẩm"
                            valuePropName="fileList"
                            getValueFromEvent={normFile}
                            rules={[{ required: true, message: 'Vui lòng tải lên ảnh!' }]}
                        >
                            <Upload.Dragger
                                name="file"
                                listType="picture"
                                beforeUpload={() => false}
                                maxCount={1}
                            >
                                <p className="ant-upload-drag-icon"><InboxOutlined /></p>
                                <p className="ant-upload-text">Nhấn hoặc kéo file vào đây</p>
                            </Upload.Dragger>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Modal >
    );
};

export default CreateProductModal;