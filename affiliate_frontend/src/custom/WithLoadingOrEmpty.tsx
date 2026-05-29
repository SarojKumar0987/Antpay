import React from 'react';
import Notice from '../custom/Notice';

interface WithLoadingOrEmptyProps {
  loading: boolean;
  data: any[];
  children: React.ReactNode;
}

const WithLoadingOrEmpty: React.FC<WithLoadingOrEmptyProps> = ({
  loading,
  data,
  children,
}) => {
  if (loading) {
    return <Notice type="info" message="Loading..." />;
  }

  if (!Array.isArray(data) || data.length === 0) {
    return <Notice type="error" message="No data found" />;
  }

  return <>{children}</>;
};

export default WithLoadingOrEmpty;
