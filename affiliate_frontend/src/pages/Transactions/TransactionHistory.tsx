import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { getLeadTransaction } from '../../store/slices/Admin/getLeadTransactionHistory';
import CustomPagination from '../../custom/CustomPagination';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import MobileDataCard from '../../custom/MobileDataCard';
import Button from '../../custom/Button';
import { FaFilter } from 'react-icons/fa6';
import WithLoadingOrEmpty from '../../custom/WithLoadingOrEmpty';
import { getRoleTitle, maskEmail, maskPanNumber, maskPhoneNumber } from '../../util/commonUtilityFunction';
interface TransformedTransaction {
  lead_id: number;
  user_by: string;
  date: string;
  amount: string;
  type: string;
  status: JSX.Element;
  lead_name: string;
  lead_email: string;
  lead_phone: string;
  lead_pan_no: string;
  lead_city: string;
  lead_state: string;
  lead_pin_code: string;
  application_status: JSX.Element;
  product_name: string;
  remark: string;
  additional_data: string;
  product_names: string;
}

const TransactionHistory: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    transactionStatus: '',
    applicationStatus: '',
    state: '',
    city: '',
  });
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { data: adminLeadTransactionData, loading } = useSelector(
    (state: RootState) => state.adminLeadTransaction,
  );

  useEffect(() => {
    dispatch(getLeadTransaction({ currentPage, pageSize }));
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const transactions = adminLeadTransactionData?.data || [];
  const totalPages = adminLeadTransactionData?.last_page || 1;

  const roleTitle = getRoleTitle();

  // const handleAddTransaction = () => {
  //   navigate('/transactions/new');
  // };

  const getStatusBadge = (status: string | number) => {
    const statusMap: { [key: string]: { label: string; className: string } } = {
      '1': { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
      '2': { label: 'In Progress', className: 'bg-blue-100 text-blue-800' },
      '3': {
        label: 'Application Submitted',
        className: 'bg-purple-100 text-purple-800',
      },
      '4': {
        label: 'Successfully Completed',
        className: 'bg-green-100 text-green-800',
      },
      '5': { label: 'Rejected', className: 'bg-red-100 text-red-800' },
    };

    const statusInfo = statusMap[status.toString()] || {
      label: 'Unknown',
      className: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`inline-block px-2 py-1 rounded text-xs font-medium ${statusInfo.className}`}
      >
        {statusInfo.label}
      </span>
    );
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      const payload = {
        ...filters,
        dateRange,
      };
      const [start_date, end_date] = dateRange.split(' to ');
      const params = {
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        application_status: payload.applicationStatus,
        transaction_status: payload.transactionStatus,
        city: payload.city,
        state: payload.state,
        search: value,
      };
      dispatch(getLeadTransaction(params));
    }
  };

  const allFilterOptions = [
    {
      label: 'Application Status',
      key: 'applicationStatus',
      options: [
        { label: 'New', value: '1' },
        { label: 'In Process', value: '2' },
        { label: 'Submitted', value: '3' },
        { label: 'Progress', value: '4' },
        { label: 'Approved', value: '5' },
        { label: 'Rejected', value: '6' },
      ],
    },
    {
      label: 'Transaction Status',
      key: 'transactionStatus',
      options: [
        { label: 'Pending', value: '1' },
        { label: 'In Progress', value: '2' },
        { label: 'Application Submitted', value: '3' },
        { label: 'Successfully Completed', value: '4' },
        { label: 'Rejected', value: '5' },
      ],
    },
    { label: 'City', key: 'city' },
    { label: 'State', key: 'state' },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 4);

  const handleMoreFilters = () => {
    setShowAllFilters((prev) => !prev);
  };

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const payload = {
      ...filters,
      dateRange,
    };
    const value = searchTerm.length >= 3 ? searchTerm : '';
    const [start_date, end_date] = dateRange.split(' to ');
    const params = {
      currentPage,
      pageSize,
      start_date: start_date,
      end_date: end_date,
      application_status: payload.applicationStatus,
      transaction_status: payload.transactionStatus,
      city: payload.city,
      state: payload.state,
      search: value,
    };
    dispatch(getLeadTransaction(params));
  };

  const getStatus = (status: string | number) => {
    const statusMap: { [key: string]: { label: string; className: string } } = {
      '1': { label: 'New', className: 'bg-yellow-100 text-yellow-800' },
      '2': { label: 'In Process', className: 'bg-blue-100 text-blue-800' },
      '3': { label: 'Submitted', className: 'bg-purple-100 text-purple-800' },
      '4': { label: 'Progress', className: 'bg-green-100 text-green-300' },
      '5': { label: 'Approved', className: 'bg-red-100 text-green-800' },
      '6': { label: 'Rejected', className: 'bg-red-100 text-red-800' },
    };

    const statusInfo = statusMap[status.toString()] || {
      label: 'Unknown',
      className: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`inline-block px-2 py-1 rounded text-xs font-medium ${statusInfo.className}`}
      >
        {statusInfo.label}
      </span>
    );
  };

  // if (loading) return <Loader />;

  const transformedData: TransformedTransaction[] = transactions.map(
    (t: any) => ({
      lead_id: t.lead?.id,
      user_by: t.user_by,
      date: t.created_at ? new Date(t.created_at).toLocaleDateString() : '-',
      amount: t.amount,
      type: t.product?.product_name || '-',
      status: getStatusBadge(t.transaction_status),
      lead_name: t.lead?.name || '-',
      lead_email: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskEmail(t.lead?.email) : t.lead?.email || '-',
      lead_phone: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(t.lead?.phone) : t.lead?.phone || '-',
      lead_pan_no: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPanNumber(t.lead?.pan_no) : t.lead?.pan_no || '-',
      lead_city: t.lead?.city || '-',
      lead_state: t.lead?.state || '-',
      lead_pin_code: t.lead?.pin_code || '-',
      application_status: getStatus(t.lead?.application_status || 0),
      product_name: t.product?.product_name || '-',
      product_names: t.product_names || '-',
      remark: t.transaction_remark || '-',
      additional_data: Object.entries(t.additional_data)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', '),
    }),
  );

  const columns = [
    { header: 'Lead Name', accessor: 'lead_name' },
    { header: 'Phone', accessor: 'lead_phone' },
    { header: 'Product', accessor: 'product_names' },
    { header: 'Lead By', accessor: 'user_by' },
    { header: 'Email', accessor: 'lead_email' },
    { header: 'PAN No', accessor: 'lead_pan_no' },
    { header: 'City', accessor: 'lead_city' },
    { header: 'State', accessor: 'lead_state' },
    { header: 'Pin Code', accessor: 'lead_pin_code' },
    { header: 'Remark', accessor: 'remark' },
    { header: 'Application Status', accessor: 'application_status' },
    { header: 'Amount', accessor: 'amount' },
    { header: 'Transaction Status', accessor: 'status' },
    { header: 'Additional Data', accessor: 'additional_data' },
    { header: 'Date', accessor: 'date' },
  ];

  return (
    <>
      <Breadcrumb pageName="Lead Report" />
      {isFilterVisible && (
        <CustomFilter
          dateRange={dateRange}
          dateOption={true}
          allFilterOptions={allFilterOptions.length}
          onDateChange={setDateRange}
          filters={filterOptions}
          filterValues={filters}
          onFieldChange={handleFieldChange}
          onApply={applyFilters}
          onMore={handleMoreFilters}
        />
      )}
      {/* <div className="place-items-end mb-4">
        <Button
          name="Add Transaction"
          icons={<FaPlusCircle />}
          onClick={handleAddTransaction}
        />
      </div> */}
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <CustomSearch value={searchTerm} onChange={handleSearchChange} />
        <div className="flex flex-wrap justify-between sm:justify-start items-center w-full sm:w-auto">
          {/* Custom Toggle Filter Switch */}
          <Button
            name={isFilterVisible ? 'Hide Filters' : 'Show Filters'}
            icons={<FaFilter />}
            onClick={() => setIsFilterVisible((prev) => !prev)}
          />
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
            setCurrentPage(1); // Reset to first page when size changes
          }}
        />
      </div>

      <div className="flex flex-col gap-10">
        {/* Desktop Table */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark overflow-x-auto">
          <WithLoadingOrEmpty loading={loading} data={transformedData}>
            <CustomTable columns={columns} data={transformedData} />
          </WithLoadingOrEmpty>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          <WithLoadingOrEmpty loading={loading} data={transformedData}>
            {transformedData.map((row, idx) => (
              <MobileDataCard
                key={idx}
                row={row}
                fields={[
                  { label: 'Lead Name', accessor: 'lead_name' },
                  { label: 'Phone', accessor: 'lead_phone' },
                  { label: 'Product', accessor: 'product_names' },
                  { label: 'Lead By', accessor: 'user_by' },
                  { label: 'Email', accessor: 'lead_email' },
                  { label: 'PAN No', accessor: 'lead_pan_no' },
                  { label: 'City', accessor: 'lead_city' },
                  { label: 'State', accessor: 'lead_state' },
                  { label: 'Pin Code', accessor: 'lead_pin_code' },
                  { label: 'Remark', accessor: 'remark' },
                  {
                    label: 'Application Status',
                    accessor: 'application_status',
                  },
                  { label: 'Amount', accessor: 'amount' },
                  { label: 'Transaction Status', accessor: 'status' },
                  { label: 'Additional Data', accessor: 'additional_data' },
                  { label: 'Date', accessor: 'date', isDate: true },
                ]}
              />
            ))}
          </WithLoadingOrEmpty>
        </div>
      </div>
    </>
  );
};

export default TransactionHistory;
