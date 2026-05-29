import React from 'react';
import { MdInfo, MdWarning, MdError, MdCheckCircle } from 'react-icons/md';

type NoticeType = 'info' | 'warning' | 'error' | 'success';

interface NoticeProps {
  type?: NoticeType;
  message: string;
  className?: string;
}

const typeStyles: Record<NoticeType, string> = {
  info: 'bg-blue-100 border-blue-500 text-blue-700 dark:bg-blue-900 dark:border-blue-400 dark:text-blue-200',
  warning:
    'bg-yellow-100 border-yellow-500 text-yellow-700 dark:bg-yellow-900 dark:border-yellow-400 dark:text-yellow-200',
  error:
    'bg-red-100 border-red-500 text-red-700 dark:bg-red-900 dark:border-red-400 dark:text-red-200',
  success:
    'bg-green-100 border-green-500 text-green-700 dark:bg-green-900 dark:border-green-400 dark:text-green-200',
};

const typeIcons: Record<NoticeType, JSX.Element> = {
  info: <MdInfo className="w-5 h-5 mr-2" />,
  warning: <MdWarning className="w-5 h-5 mr-2" />,
  error: <MdError className="w-5 h-5 mr-2" />,
  success: <MdCheckCircle className="w-5 h-5 mr-2" />,
};

const Notice: React.FC<NoticeProps> = ({
  type = 'info',
  message,
  className = '',
}) => {
  return (
    <div
      className={`flex justify-center items-center text-sm p-4 rounded-md border-l-4 text-center ${typeStyles[type]} ${className}`}
    >
      {typeIcons[type]}
      <span>{message}</span>
    </div>
  );
};

export default Notice;
