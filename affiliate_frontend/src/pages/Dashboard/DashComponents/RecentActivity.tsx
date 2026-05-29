import React from 'react';
import { CheckCircle, Info } from 'lucide-react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';

interface Notification {
  id: number;
  message: string;
  created_at: string;
}

interface RecentActivityProps {
  notifications: Notification[];
}

const RecentActivity: React.FC<RecentActivityProps> = ({ notifications }) => {
  const getDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    const time = format(date, 'hh:mm a');

    if (isToday(date)) return `Today at ${time}`;
    if (isYesterday(date)) return `Yesterday at ${time}`;
    return `${format(date, 'MMM d, yyyy')} at ${time}`;
  };

  return (
    <div className="bg-white dark:bg-[#2e3b55] p-4 rounded-lg shadow-sm h-[575px] overflow-y-auto">
      <h3 className="font-semibold mb-3 dark:text-gray-200">
        Recent Notification
      </h3>
      <ul className="space-y-3 text-sm">
        {notifications.map((notification) => (
          <li key={notification.id} className="flex items-start gap-2">
            <div className="mt-1">
              <CheckCircle className="text-blue-500 w-4 h-4" />
            </div>
            <div>
              <p className="dark:text-gray-200">{notification.message}</p>
              <p className="text-xs text-gray-500 dark:text-gray-200">
                {getDateLabel(notification.created_at)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentActivity;
