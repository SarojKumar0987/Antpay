import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import siteConfig from '../../util/siteConfig';
import { authApi } from '../Authentication/api';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { getLeadTransaction } from '../../store/slices/Admin/getLeadTransactionHistory';
import CustomPagination from '../../custom/CustomPagination';
import CustomFilter from '../../custom/CustomFilter';
import CustomExportIcon from '../../custom/CustomExportIcon';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import CustomSearch from '../../custom/CustomSearch';
import Notice from '../../custom/Notice';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../custom/CustomAction';
import UpdateModal from '../../custom/UpdateModal';
import MobileDataCard from '../../custom/MobileDataCard';
import { exportToExcel, getRoleTitle, maskEmail, maskPanNumber, maskPhoneNumber } from '../../util/commonUtilityFunction';
import Button from '../../custom/Button';
import { FaFilter } from 'react-icons/fa6';

interface Transaction {
  id: number;
  transaction_status: string;
  transaction_remark: string;
  updated_at: string;
  additional_data: {
    [key: string]: string | number;
  };
  amount: string;
  transaction_number: string;
  user_by: string;
  created_at: string;
  lead: {
    id: number;
    name: string;
    email: string;
    phone: string;
    pan_no: string;
    city: string;
    state: string;
    pin_code: string;
    application_status: number;
    application_remark: string;
  };
  product_names: string;
  product: {
    id: number;
    product_name: string;
  };
}

interface TransformedTransaction {
  lead_id: number;
  user_by: string;
  date: string;
  amount: string;
  transaction_number: string;
  status: JSX.Element;
  transaction_remark: string;
  lead_name: string;
  lead_email: string;
  lead_phone: string;
  lead_pan_no: string;
  lead_city: string;
  lead_state: string;
  lead_pin_code: string;
  product_name: string;
  additional_data: string;
  actions: JSX.Element;
  product_names: string;
}

const AdminTransactionHistory: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [openModel, setOpenModal] = useState<boolean>(false);
  const [newTxnStatus, setNewTxnStatus] = useState<number>();
  const [newTxnRemark, setNewTxnRemark] = useState<string>('');
  const [amount, setAmount] = useState<number>();
  const [txnReferenceNumber, setTxnReferenceNumber] = useState<string>();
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

  const handleUpdateStatus = async () => {
    if (!editingTransaction) return;

    try {
      if (selectedTransaction) {
        const res = await authApi.post(
          `${siteConfig.ADDITIONAL_UPDATE_ADMIN}/${selectedTransaction.id}`,
          {
            lead_id: selectedTransaction.lead.id,
            id: selectedTransaction.id,
            transaction_status: newTxnStatus,
            transaction_remark: newTxnRemark,
            amount: amount,
            transaction_number: txnReferenceNumber,
          },
        );
        if (res.status == 200 || res.status == 201) {
          dispatch(getLeadTransaction({ currentPage, pageSize }));
        } else {
          throw new Error('Failed to update transaction');
        }
      }

      // toast.success('Status updated successfully');
      setOpenModal(false);
      setEditingTransaction(null);
      // fetchTransactions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const exportColumns = [
    { header: 'Transaction ID', accessor: 'id' },
    { header: 'Product Name', accessor: 'product_names' },
    { header: 'Transaction Status', accessor: 'transaction_status_text' },
    { header: 'Transaction Remark', accessor: 'transaction_remark' },
    { header: 'Amount', accessor: 'amount' },
    { header: 'Created At', accessor: 'created_at' },
    { header: 'User By', accessor: 'user_by' },

    // Nested under lead
    { header: 'Lead Name', accessor: 'lead.name' },
    { header: 'Lead Email', accessor: 'lead.email' },
    { header: 'Lead Phone', accessor: 'lead.phone' },
    { header: 'Lead PAN No', accessor: 'lead.pan_no' },
    { header: 'Lead Pin Code', accessor: 'lead.pin_code' },
    { header: 'Lead City', accessor: 'lead.city' },
    { header: 'Lead State', accessor: 'lead.state' },
  ];

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getLeadTransaction()); // No pagination
      const allData = fullResponse?.payload?.data || [];

      const formattedData = allData.map((row: any, index: number) => {
        const rowData: Record<string, any> = {
          'Serial No': index + 1,
        };

        const customFields =
          typeof row.custom_fields === 'string'
            ? JSON.parse(row.custom_fields)
            : row.custom_fields || {};

        exportColumns.forEach((col) => {
          try {
            const accessorParts = col.accessor.split('.');
            let cellValue: any = row;

            for (const part of accessorParts) {
              if (part === 'custom_fields') {
                cellValue = customFields;
              } else {
                cellValue = cellValue?.[part];
              }
            }

            rowData[col.header] =
              cellValue === null || cellValue === undefined || cellValue === ''
                ? 'N/A'
                : cellValue;
          } catch {
            rowData[col.header] = 'N/A';
          }
        });

        return rowData;
      });

      exportToExcel(formattedData, 'transaction-history');
      dispatch(getLeadTransaction({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(getLeadTransaction()).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getLeadTransaction({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const allFilterOptions = [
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

  const renderActions = (t: any) => {
    return (
      <div className="flex items-center space-x-3.5">
        {['update Status'].map((action) => (
          <ActionIconWithTooltip
            key={action}
            id={t.id}
            action={action}
            onClick={() => {
              setEditingTransaction(t);
              setNewTxnStatus(Number(t.transaction_status) || 1);
              setOpenModal(true);
              setSelectedTransaction(t);
            }}
            icon={actionIcons['updateStatus']}
          />
        ))}
      </div>
    );
  };

  const transformedData: TransformedTransaction[] = transactions.map(
    (t: any) => ({
      actions: renderActions(t),
      lead_name: t.lead?.name || '-',
      lead_phone: roleTitle === 'Admin' ? t.lead?.phone : maskPhoneNumber(t.lead?.phone) || '-',
      product_names: t.product_names || '-',
      user_by: t.user_by,
      lead_email: roleTitle === 'Admin' ? t.lead?.email || '-' : maskEmail(t.lead?.email) || '-',
      lead_pan_no: roleTitle === 'Admin' ? t.lead?.pan_no || '-' : maskPanNumber(t.lead?.pan_no) || '-',
      lead_city: t.lead?.city || '-',
      lead_state: t.lead?.state || '-',
      lead_pin_code: t.lead?.pin_code || '-',
      status: getStatusBadge(t.transaction_status),
      transaction_remark: t.transaction_remark || '-',
      amount: t.amount || '-',
      transaction_number: t.transaction_number || '-',
      additional_data:
        Object.entries(t.additional_data)
          .map(([k, v]) => `${k}: ${v}`)
          .join(', ') || '-',
      date: t.created_at ? new Date(t.created_at).toLocaleDateString() : '-',
    }),
  );

  const columns = [
    ...(roleTitle !== "Accountant" ? [{ header: 'Actions', accessor: 'actions' }] : []),
    { header: 'Lead Name', accessor: 'lead_name' },
    { header: 'Phone', accessor: 'lead_phone' },
    { header: 'Product', accessor: 'product_names' },
    { header: 'Lead By', accessor: 'user_by' },
    { header: 'Email', accessor: 'lead_email' },
    { header: 'PAN No', accessor: 'lead_pan_no' },
    { header: 'City', accessor: 'lead_city' },
    { header: 'State', accessor: 'lead_state' },
    { header: 'Pin Code', accessor: 'lead_pin_code' },
    { header: 'Transaction Status', accessor: 'status' },
    { header: 'Transaction Remark', accessor: 'transaction_remark' },
    { header: 'Amount', accessor: 'amount' },
    { header: 'TRN Referrence', accessor: 'transaction_number' },
    { header: 'Additional Data', accessor: 'additional_data' },
    { header: 'Date', accessor: 'date' },
  ];

  return (
    <>
      <Breadcrumb pageName="Transaction History" />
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

      <div className='flex justify-between items-center mb-4 flex-wrap gap-2'>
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
          customIcon={
            <>
              <CustomExportIcon
                imgUrl={exportExcel}
                name="Export to Excel"
                onClick={handleExportToExcel}
              />
              <CustomExportIcon
                imgUrl={exportPdf}
                name="Export to Pdf"
                onClick={handleExportToPdf}
              />
            </>
          }
        />
      </div>

      <div className="flex flex-col gap-10">
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark overflow-x-auto">
          {loading ? (
            <Notice message="Loading Transaction..." type="info" />
          ) : Array.isArray(transformedData) && transformedData.length > 0 ? (
            <CustomTable columns={columns} data={transformedData} />
          ) : (
            <Notice message="No Data found" type="error" />
          )}
        </div>

        <div className="sm:hidden">
          {loading ? (
            <Notice message="Loading Transaction..." type="info" />
          ) : transformedData.length > 0 ? (
            transformedData.map((row, idx) => (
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
                  { label: 'Transaction Status', accessor: 'status' },
                  {
                    label: 'Transaction Remark',
                    accessor: 'transaction_remark',
                  },
                  { label: 'Amount', accessor: 'amount' },
                  { label: 'TRN Referrence', accessor: 'transaction_number' },
                  { label: 'Additional Data', accessor: 'additional_data' },
                  { label: 'Date', accessor: 'date', isDate: true },
                ]}
                renderActions={renderActions}
              />
            ))
          ) : (
            <Notice message="No Data found" type="error" />
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {openModel && (
        <UpdateModal
          open={openModel}
          onClose={() => setOpenModal(false)}
          onSave={handleUpdateStatus}
          itemData={editingTransaction}
          newTxnStatus={newTxnStatus}
          setNewTxnStatus={setNewTxnStatus}
          newTxnRemark={newTxnRemark}
          setNewTxnRemark={setNewTxnRemark}
          amount={amount}
          setAmount={setAmount}
          txnReferenceNumber={txnReferenceNumber}
          setTxnReferenceNumber={setTxnReferenceNumber}
        />
      )}
    </>
  );
};

export default AdminTransactionHistory;
