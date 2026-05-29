import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { getAllTransactions } from '../../store/slices/Admin/getAllTransactions';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import Notice from '../../custom/Notice';
import Badge from '../../custom/Badge';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import { getRoleTitle, maskEmail, maskPhoneNumber } from '../../util/commonUtilityFunction';

const Earnings: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    transactionType: '',
  });

  const {
    data: transaction,
    loading,
    error,
  } = useSelector((state: RootState) => state.transactions);

  const getTransactionNature = (v: string) => {
    return v === '1'
      ? 'refund'
      : v === '2'
        ? 'deduction'
        : v === '3'
          ? 'incentive'
          : v === '4'
            ? 'commission'
            : v === '5'
              ? 'payout'
              : '-';
  };

  const [SearchTerm, setSearchTerm] = useState<string>('');

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(
      getAllTransactions({
        page: currentPage,
        per_page: pageSize,
        txn_type: 'Commission,Incentive',
      }),
    );
  }, [dispatch, currentPage, pageSize]);


  if (error) return <div>Error: {error}</div>;

  const totalPages = transaction?.last_page || 1;
  const dataToView = transaction?.data || [];

  const allFilterOptions = [
    {
      label: 'Transaction Type',
      key: 'transactionType',
      options: [
        { label: 'Commission', value: 'Commission' },
        { label: 'Incentive', value: 'Incentive' }
      ],
    },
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
    const value = SearchTerm.length >= 3 ? SearchTerm : '';
    if (payload.transactionType.length === 0) {
      payload.transactionType = 'Commission,Incentive'
    }
    const [start_date, end_date] = dateRange.split(' to ');
    const params = {
      page: currentPage,
      per_page: pageSize,
      start_date: start_date,
      end_date: end_date,
      txn_type: payload?.transactionType,
      search: value
    };
    dispatch(getAllTransactions(params));
  };
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      const payload = {
        ...filters,
        dateRange,
      };
      if (payload.transactionType.length === 0) {
        payload.transactionType = 'Commission,Incentive'
      }
      const [start_date, end_date] = dateRange.split(' to ');
      const params = {
        page: currentPage,
        per_page: pageSize,
        start_date: start_date,
        end_date: end_date,
        txn_type: payload?.transactionType,
        search: value
      };
      dispatch(getAllTransactions(params));
    }
  };

  const renderMobileCard = (data: any, idx: number) => {
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md transition-all duration-1000"
      >
        {[
          { label: 'Transaction ID', value: data?.id },
          { label: 'Name', value: data?.userdetails?.full_name },
          { label: 'Phone', value: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(data?.userdetails?.phone) : data?.userdetails?.phone },
          { label: 'Email', value: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskEmail(data?.userdetails?.email) : data?.userdetails?.email },
          { label: 'Amount', value: data?.balance },
          {
            label: 'Type',
            value: data?.transaction_nature === '1' ? 'Credit' : 'Debit',
          },
          { label: 'Available Balance', value: data?.avl_balance },
          {
            label: 'Date',
            value: new Date(data?.created_at).toLocaleDateString(),
          },
          { label: 'Remarks', value: data?.transaction_remark },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">{label}:</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    );
  };

  const columns = [
    {
      header: 'Date',
      accessor: 'created_at',
      render: (_: any, row: any) =>
        new Date(row?.created_at).toLocaleDateString(),
    },
    {
      header: 'Name',
      accessor: 'full_name',
      render: (_: any, row: any) => row?.userdetails?.full_name || '',
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (_: any, row: any) => roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(row?.userdetails?.phone) : row?.userdetails?.phone || '',
    },
    {
      header: 'Email',
      accessor: 'email',
      render: (_: any, row: any) => roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskEmail(row?.userdetails?.email) : row?.userdetails?.email || '',
    },
    {
      header: 'Amount',
      accessor: 'amount',
      render: (_: any, row: any) => row?.balance || '',
    },
    {
      header: 'Transaction Nature',
      accessor: 'txn_type',
      render: (_: any, row: any) => (
        <Badge
          status={row?.transaction_nature === '1' ? 'Credit' : 'Debit'}
          type="status"
        />
      ),
    },
    {
      header: 'Transaction Type',
      accessor: 'txn_category',
      render: (_: any, row: any) => getTransactionNature(row?.transaction_type),
    },
    {
      header: 'Available Balance',
      accessor: 'avl_balance',
      render: (_: any, row: any) => row?.avl_balance || '',
    },
    {
      header: 'Remarks',
      accessor: 'remarks',
      render: (_: any, row: any) => row?.transaction_remark || '',
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Earnings" />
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
      <CustomSearch
        value={SearchTerm}
        onChange={handleSearchChange}
      />
      <div className="flex flex-col">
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
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {loading ? (<Notice message='Loadin Earnings..' type='info' />) :
            dataToView.length > 0 ? (
              <CustomTable columns={columns} data={dataToView} />
            ) : (
              <Notice type="error" message="No data found" />
            )}
        </div>
        <div className="sm:hidden">
          {dataToView.length > 0 ? (
            dataToView.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default Earnings;
