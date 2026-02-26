import React from 'react';
import { UserRole } from '../../hooks/AuthContext';
interface RoleBasedGuardProps {
    children: React.ReactNode;
    allowedRoles: UserRole[];
}

const RoleBasedGuard: React.FC<RoleBasedGuardProps> = ({ children, allowedRoles }) => {
    const role = localStorage.getItem("role");
    const isAllowed = role && allowedRoles.includes(role as UserRole);

    if (!isAllowed) {
        return null;
    }

    return <>{children}</>;
};

export default RoleBasedGuard;