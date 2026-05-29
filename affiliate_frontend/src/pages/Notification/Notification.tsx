import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import toast from 'react-hot-toast';
import { BsBellFill } from 'react-icons/bs';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import CustomTable from '../../custom/CustomTable';
import CustomSearch from '../../custom/CustomSearch';
import CustomPagination from '../../custom/CustomPagination';
import Notice from '../../custom/Notice';

const Notification = () => {
  const { pathname } = useLocation();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const isUserNotification = pathname === '/notification/users-notification';

  useEffect(() => {
    fetchNotifications();
    return () => {
      setNotifications([]);
    };
  }, [pathname, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [pathname]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const url = isUserNotification
        ? siteConfig.NOTIFICATION_USER_BY_ADMIN
        : siteConfig.GET_NOTIFICATIONS_ADMIN;

      const { data } = await authApi.get(url, {
        params: {
          page: currentPage,
          per_page: pageSize,
        },
      });

      if (data.status) {
        setNotifications(data.notifications?.data || []);
        setTotalPages(data.notifications?.last_page || 1);
      } else {
        toast.error(data.message || 'Failed to fetch notifications');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Message',
      accessor: 'message',
      render: (_: any, row: any) => row.message,
    },
    {
      header: 'Notifiable',
      accessor: 'notifiable',
    },
    {
      header: 'Read Status',
      accessor: 'read_at',
      render: (_: any, row: any) =>
        row.read_at
          ? moment(row.read_at).format('MMM D, YYYY h:mm A')
          : 'Not Read',
    },
    {
      header: 'Date',
      accessor: 'created_at',
      render: (_: any, row: any) =>
        moment(row.created_at).format('MMM D, YYYY h:mm A'),
    },
  ];

  const renderMobileCard = (item: any, index: number) => (
    <div
      key={index}
      className={`rounded-lg border p-4 shadow-sm ${
        item.read_at
          ? 'bg-gray-100 dark:bg-meta-4'
          : 'bg-blue-50 dark:bg-blue-900'
      }`}
    >
      <div className="text-sm font-medium text-black dark:text-white">
        {item.message}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
        {moment(item.created_at).format('MMM D, YYYY h:mm A')}
      </div>
    </div>
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto mt-6 p-4 sm:p-6 bg-white dark:bg-boxdark dark:border dark:border-strokedark rounded-2xl shadow-lg overflow-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-black dark:text-white flex items-center gap-2">
          <BsBellFill /> Notifications
        </h2>
        {/* <CustomSearch value={searchTerm} onChange={handleSearchChange} /> */}
      </div>

      <div className="mb-4">
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      </div>

      {loading ? (
        <Notice message="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <Notice type="error" message="No notifications found." />
      ) : (
        <>
          {/* Desktop View */}
          <div className="hidden sm:block">
            <CustomTable columns={columns} data={notifications} />
          </div>

          {/* Mobile View */}
          <div className="sm:hidden space-y-4">
            {notifications.map(renderMobileCard)}
          </div>
        </>
      )}
    </div>
  );
};

export default Notification;
