import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ADMIN_ROLE_TYPE, USER_TYPE } from '../../util/siteConfig';

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const userType = localStorage.getItem(USER_TYPE);

  if (userType !== ADMIN_ROLE_TYPE) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;
