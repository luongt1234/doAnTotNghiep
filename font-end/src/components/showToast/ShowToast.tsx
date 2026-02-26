import { notification, Progress } from "antd";
import { CheckCircleOutlined, WarningOutlined, CloseOutlined, InfoCircleOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import "./ShowToast.scss"
import React from "react";

type NotificationType = 'success' | 'error' | 'warning' | 'info';

let currentNotificationKey: any = null;

const ShowToast = (
    type: NotificationType,
    title: string,
    description: string,
    duration = 4,
    percentProgress?: number,
) => {
    const key: any = 'uniqueNotificationKey';
    currentNotificationKey = key;
    return notification[type]({
        key,
        message: title ?? "Thông báo",
        description: (
            <div>
                <span dangerouslySetInnerHTML={{ __html: description }}></span>
                {percentProgress && percentProgress > 0 && <Progress percent={percentProgress} style={{ color: 'white' }} />}
            </div>
        ),
        duration,
        onClose: () => {
            // Reset the key when the notification closes
            if (currentNotificationKey === key) {
                currentNotificationKey = null;
            }
        },
        className: `custom-notification notification-${type}`,
        style:
            type === "success"
                ? { backgroundColor: "#E6F9EF", color: '#006735' }
                : type === "info"
                    ? { backgroundColor: "blue", color: 'black' }
                    : type === "warning"
                        ? { backgroundColor: "#FEF7F3", color: '#B54F0D' }
                        : { backgroundColor: "#FDE5EA", color: '#CB002B' },
        icon:
            type === 'success'
                ? <CheckCircleOutlined className="toast-icon" style={{ color: 'white' }} />
                : type === 'info'
                    ? <InfoCircleOutlined className="toast-icon" style={{ color: 'white' }} />
                    : type === 'warning'
                        ? <WarningOutlined className="toast-icon" style={{ color: 'white' }} />
                        : <ExclamationCircleOutlined className="toast-icon" style={{ color: 'white' }} />,
        closeIcon: <CloseOutlined style={{ color: 'white' }} />,
    });
};

export default ShowToast;
