import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { getAllTransactionData } from '../../store/slices/Admin/gellAllTransaction';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import Notice from '../../custom/Notice';
import Badge from '../../custom/Badge';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import Button from '../../custom/Button';
import { FaFilter } from 'react-icons/fa6';
import { getRoleTitle, maskEmail, maskPhoneNumber } from '../../util/commonUtilityFunction';

const WalletLedger: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = React.useState<any>('');
  const [showAllFilters, setShowAllFilters] = React.useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = React.useState(false);
  const [filters, setFilters] = React.useState({
    transaction_nature: '',
    transaction_type: '',
  });
  const [SearchTerm, setSearchTerm] = React.useState<string>('');

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const roleTitle = getRoleTitle();

  const allFilterOptions = [
    {
      label: 'Transaction Nature',
      key: 'transaction_nature',
      options: [
        {
          label: 'Credit',
          value: '1',
        },
        {
          label: 'Debit',
          value: '2',
        },
      ],
    },
    {
      label: 'Transaction Type',
      key: 'transaction_type',
      options: [
        {
          label: 'Refund',
          value: 'Refund',
        },
        {
          label: 'Deduction',
          value: 'Deduction',
        },
        {
          label: 'Incentive',
          value: 'Incentive',
        },
        {
          label: 'Commission',
          value: 'Commission',
        },
        {
          label: 'Payout',
          value: 'Payout',
        },
      ],
    },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 3);

  const applyFilters = () => {
    const payload = {
      ...filters,
      dateRange,
    };
    const [start_date, end_date] = dateRange.split(' to ');
    const value = SearchTerm.length >= 3 ? SearchTerm : '';
    dispatch(
      getAllTransactionData({
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        transaction_nature: payload?.transaction_nature,
        transaction_type: payload?.transaction_type,
        seacrh: value,
      }),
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
      dispatch(
        getAllTransactionData({
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          transaction_nature: payload?.transaction_nature,
          transaction_type: payload?.transaction_type,
          search: value,
        }),
      );
    }
  };

  const {
    data: transaction,
    loading,
    error,
  } = useSelector(
    (state: RootState): { data: any; loading: boolean; error: string | null } =>
      state.getAllTransaction,
  );

  const getTransactionNature = (v: any) => {
    const value = v;
    return value === '1'
      ? 'refund'
      : value === '2'
      ? 'deduction'
      : value === '3'
      ? 'incentive'
      : value === '4'
      ? 'commission'
      : value === '5'
      ? 'payout'
      : value === null && '-';
  };

  useEffect(() => {
    dispatch(getAllTransactionData({ currentPage, pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const totalPages = transaction?.last_page || 1;
  const dataToView = transaction?.data;
  if (error) {
    return <div>Error: {error}</div>;
  }

  const commissionDetails = dataToView || [];

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {[
          { label: 'Transaction ID', value: details?.id },
          {
            label: 'Name',
            value: details?.userdetails?.full_name || '',
          },
          {
            label: 'Phone',
            value: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(details?.userdetails?.phone) : details?.userdetails?.phone,
          },
          {
            label: 'Email',
            value: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskEmail(details?.userdetails?.email) : details?.userdetails?.email,
          },
          {
            label: 'Amount',
            value: details?.balance,
          },
          {
            label: 'Type',
            value: details?.transaction_nature == '1' ? 'Credit' : 'Debit',
          },
          {
            label: 'Available Balance',
            value: details?.avl_balance,
          },
          {
            label: 'Date',
            value: new Date(details?.created_at).toLocaleDateString() || '',
          },
          {
            label: 'Remarks',
            value: details?.transaction_remark,
          },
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
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return new Date(details.created_at).toLocaleDateString() || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Name',
      accessor: 'full_name',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.userdetails?.full_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(details.userdetails.phone) : details.userdetails.phone || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'email',
      accessor: 'email',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskEmail(details.userdetails.email) : details.userdetails.email || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Amount',
      accessor: 'amount', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.balance || '';
        } catch {
          return '';
        }
      },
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
      accessor: 'txn_type',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return getTransactionNature(details.transaction_type);
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Available Balance',
      accessor: 'avl_balance',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.avl_balance || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Remarks',
      accessor: 'remarks',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.transaction_remark || '';
        } catch {
          return '';
        }
      },
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Wallet Ledger" />
      {isFilterVisible && (
        <div>
          <CustomFilter
            dateRange={dateRange}
            dateOption={true}
            allFilterOptions={allFilterOptions.length}
            onDateChange={setDateRange}
            filters={filterOptions}
            filterValues={filters}
            onFieldChange={handleFieldChange}
            onApply={applyFilters}
          />
        </div>
      )}
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <CustomSearch value={SearchTerm} onChange={handleSearchChange} />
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

      <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
        {loading ? (
          <Notice message="Loading..." type="info" />
        ) : Array.isArray(commissionDetails) && commissionDetails.length > 0 ? (
          <CustomTable columns={columns} data={commissionDetails} />
        ) : (
          <Notice type="error" message="No data found" />
        )}
      </div>
      <div className="sm:hidden">
        {/* mobile view */}
        <div className="sm:hidden">
          {Array.isArray(dataToView) && dataToView.length > 0 ? (
            dataToView.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default WalletLedger;
