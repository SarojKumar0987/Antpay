import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useNavigate } from 'react-router-dom';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import Badge from '../../custom/Badge';
import {
  clearAllSupportTickets,
  getAllSupportTickets,
} from '../../store/slices/getAllSupportTicketSlice';
import Button from '../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import moment from 'moment';
import { actionIcons } from '../../custom/CustomAction';
import CustomFilter from '../../custom/CustomFilter';
import { getIsAdmin } from '../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';
import WithLoadingOrEmpty from '../../custom/WithLoadingOrEmpty';

const SupportTicketList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    subject: '',
    status: '',
    priority: '',
  });

  const { tickets, loading } = useSelector(
    (
      state: RootState,
    ): {
      tickets: any;
      loading: boolean;
      error: string | null;
    } => state.allSupportTickets,
  );

  const ticketData =
  tickets?.data?.data?.data?.slice().sort((a: any, b: any) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  ) || [];
  const totalPages = tickets?.data?.data?.last_page || 1;

  useEffect(() => {
    dispatch(getAllSupportTickets({ currentPage, pageSize }));
    return () => {
      dispatch(clearAllSupportTickets());
    };
  }, [dispatch, currentPage, pageSize]);

  const handleNavigate = (id?: any) => {
    navigate(id ? `/chat/${id}` : '/support/tickets-form');
  };

  if (loading) return <Loader />;

  const formatDate = (isoDate: string): string => {
    return moment(isoDate).format('DD-MM-YYYY');
  };

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = async () => {
    const params: any = {
      currentPage,
      pageSize,
    };
    if (filters.subject) params.subject = filters.subject;
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (dateRange?.startDate) params.start_date = dateRange.startDate;
    if (dateRange?.endDate) params.end_date = dateRange.endDate;
    dispatch(getAllSupportTickets(params));
  };

  const subCategoryOptions = [
    { label: 'Transaction Issues', value: 'transaction_issues' },
    { label: 'Commission Issues', value: 'commission_issues' },
    { label: 'General Queries', value: 'general_queries' },
    { label: 'Account related Issues', value: 'account_related_issues' },
    { label: 'Technical Errors', value: 'technical_errors' },
    { label: 'Lead Management Issues', value: 'lead_management_issues' },
    { label: 'Payment/Withdrawal Issues', value: 'payment_withdrawal_issues' },
    {
      label: 'Partner Portal Access Issues',
      value: 'partner_portal_access_issues',
    },
  ];

  const allFilterOptions = [
    {
      label: 'Subject',
      key: 'subject',
      options: subCategoryOptions,
    },
    {
      label: 'Priority',
      key: 'priority',
      options: [
        { label: 'High', value: 'high' },
        { label: 'Medium', value: 'medium' },
        { label: 'Low', value: 'low' },
      ],
    },
    {
      label: 'Status',
      key: 'status',
      options: [
        { label: 'Open', value: 'open' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Closed', value: 'closed' },
        { label: 'Resolved', value: 'resolved' },
      ],
    },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 4);

  const handleMoreFilters = () => {
    setShowAllFilters((prev) => !prev);
  };

  const renderActions = (id: any) => {
    return (
      <div className="flex items-center space-x-3.5">
        {['chat'].map((action) => (
          <button
            key={action}
            onClick={() => handleNavigate(id)}
            className="hover:text-primary"
          >
            {actionIcons[action]}
          </button>
        ))}
      </div>
    );
  };

  const renderMobileCard = (ticket: any, idx: number) => (
    <div
      key={idx}
      className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
    >
      {[
        { label: 'Subject', value: ticket.subject },
        { label: 'Priority', value: ticket.priority },
        {
          label: 'Status',
          value: <Badge status={ticket.status} type="status" />,
        },
        { label: 'Created At', value: formatDate(ticket.created_at) },
      ].map(({ label, value }) => (
        <div
          key={label}
          className="flex justify-between text-sm text-black dark:text-white mb-2"
        >
          <span className="text-gray-500">{label}:</span>
          <span>{value}</span>
        </div>
      ))}

      {/* Action Buttons (e.g., Chat) */}
      <div className="mt-4 pt-3 flex justify-end">
        {renderActions(ticket.id)}
      </div>
    </div>
  );

  const columns = [
    {
      header: 'Actions',
      accessor: 'id',
      render: (_: any, row: any) => renderActions(row.id),
    },
    { header: 'Subject', accessor: 'subject' },
    { header: 'Priority', accessor: 'priority' },
    {
      header: 'Status',
      accessor: 'status',
      render: (_: any, row: any) => <Badge status={row.status} type="status" />,
    },
    {
      header: 'Created At',
      accessor: 'created_at',
      render: (_: any, row: any) => formatDate(row.created_at),
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Support Ticket List" />
      {isFilterVisible && (
        <CustomFilter
          dateRange={dateRange}
          dateOption={false}
          allFilterOptions={allFilterOptions.length}
          onDateChange={setDateRange}
          filters={filterOptions}
          filterValues={filters}
          onFieldChange={handleFieldChange}
          onApply={applyFilters}
          onMore={handleMoreFilters}
        />
      )}
      <div className="flex justify-end items-center mb-4 flex-wrap gap-2">
        <div className="flex flex-wrap justify-end sm:justify-start items-center w-full sm:w-auto">
          {/* Custom Toggle Filter Switch */}
          <Button
            name={isFilterVisible ? 'Hide Filters' : 'Show Filters'}
            icons={<FaFilter />}
            onClick={() => setIsFilterVisible((prev) => !prev)}
          />
          {!getIsAdmin() && (
            <Button
              name="Add New"
              icons={<FaPlusCircle />}
              onClick={() => handleNavigate()}
            />
          )}
        </div>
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

      <div className="flex flex-col gap-10">
        {/* Desktop Table */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <WithLoadingOrEmpty loading={loading} data={ticketData}>
            <CustomTable columns={columns} data={ticketData} />
          </WithLoadingOrEmpty>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          <WithLoadingOrEmpty loading={loading} data={ticketData}>
            {ticketData.map(renderMobileCard)}
          </WithLoadingOrEmpty>
        </div>
      </div>
    </>
  );
};

export default SupportTicketList;
