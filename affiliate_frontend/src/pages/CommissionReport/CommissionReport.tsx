import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import Notice from '../../custom/Notice';
import CustomPagination from '../../custom/CustomPagination';
import {
  clearLeadCommissions,
  fetchLeadCommissions,
} from '../../store/slices/Admin/leadCommissionSlice';
import moment from 'moment';
import { getRoleTitle, maskPhoneNumber } from '../../util/commonUtilityFunction';

const CommissionReport: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: commissionData,
    loading,
    error,
  } = useSelector(
    (state: RootState): { data: any; loading: boolean; error: string | null } =>
      state.leadCommission,
  );

  useEffect(() => {
    dispatch(fetchLeadCommissions({ currentPage, pageSize }));
    return () => {
      dispatch(clearLeadCommissions());
    };
  }, [dispatch, currentPage, pageSize]);

  const commissionList = commissionData?.data?.data?.data || [];
  const totalPages = commissionData?.data?.data?.last_page || 1;

  const formatDate = (isoDate: string): string => {
    return moment(isoDate).format('DD-MM-YYYY');
  };

  const roleTitle = getRoleTitle();

  const renderMobileCard = (data: any, idx: number) => {
    const lead = data.lead || {};
    const wallet = data.wallet_ledger || {};
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {[
          { label: 'Transaction Number', value: data.transaction_number },
          { label: 'Amount', value: `₹${data.amount}` },
          { label: 'Product By', value: data.product_by },
          { label: 'User', value: data.user_by },
          { label: 'Lead Name', value: lead.name },
          { label: 'Lead Phone', value: roleTitle === 'Admin' ? lead.phone : maskPhoneNumber(lead.phone) },
          { label: 'Product Category', value: lead.product_category },
          { label: 'Sub Category', value: lead.product_sub_category },
          { label: 'Wallet Balance', value: `₹${wallet.balance}` },
          {
            label: 'Date',
            value: formatDate(wallet.created_at),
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
      header: 'Transaction No',
      accessor: 'transaction_number',
      render: (_: any, row: any) => row.transaction_number,
    },
    {
      header: 'Amount',
      accessor: 'amount',
      render: (_: any, row: any) => `₹${row.amount}`,
    },
    {
      header: 'Product By',
      accessor: 'product_by',
      render: (_: any, row: any) => row.product_by,
    },
    {
      header: 'User',
      accessor: 'user_by',
      render: (_: any, row: any) => row.user_by,
    },
    {
      header: 'Lead Name',
      accessor: 'lead.name',
      render: (_: any, row: any) => row.lead?.name,
    },
    {
      header: 'Phone',
      accessor: 'lead.phone',
      render: (_: any, row: any) => roleTitle === 'Admin' ? row.lead?.phone : maskPhoneNumber(row.lead?.phone),
    },
    {
      header: 'Category',
      accessor: 'lead.product_category',
      render: (_: any, row: any) => row.lead?.product_category,
    },
    {
      header: 'Sub Category',
      accessor: 'lead.product_sub_category',
      render: (_: any, row: any) => row.lead?.product_sub_category,
    },
    {
      header: 'Wallet Balance',
      accessor: 'wallet_ledger.balance',
      render: (_: any, row: any) => `₹${row.wallet_ledger?.balance}`,
    },
    {
      header: 'Date',
      accessor: 'wallet_ledger.created_at',
      render: (_: any, row: any) => formatDate(row.wallet_ledger?.created_at),
    },
  ];

  if (loading) return <Loader />;
  if (error) return <Notice type="error" message={error} />;

  return (
    <>
      <Breadcrumb pageName="Commission Report" />

      <div className="mb-4">
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1); // Reset to first page on size change
          }}
        />
      </div>

      <div className="flex flex-col gap-10">
        {/* Desktop Table */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {Array.isArray(commissionList) && commissionList.length > 0 ? (
            <CustomTable columns={columns} data={commissionList} />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {Array.isArray(commissionList) && commissionList.length > 0 ? (
            commissionList.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default CommissionReport;
