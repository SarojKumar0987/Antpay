import React, { useEffect } from 'react';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Loader from '../../custom';
import toast from 'react-hot-toast';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../custom/CustomAction';
import Badge from '../../custom/Badge';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import CustomTable from '../../custom/CustomTable';
import {
  clearAllAdminUsersExportData,
  getAllAdminUsersExportData,
} from '../../store/slices/Admin/getAdminUsersExport';
import {
  exportToExcel,
  formatDateDDMMYYYY,
  getRoleTitle,
  maskEmail,
  maskPanNumber,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';
import { Tooltip } from 'react-tooltip';
import { MdFileUpload } from 'react-icons/md';
import CustomUploadCsv from '../../custom/CustomUploadCsv';
import CustomPagination from '../../custom/CustomPagination';
import CustomExportIcon from '../../custom/CustomExportIcon';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import { format } from 'date-fns';
import { TiInfoLarge } from 'react-icons/ti';
import siteConfig, { IMG_URL } from '../../util/siteConfig';
import { authApi } from '../Authentication/api';

const UsersReports = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);

  const { data: adminUsersExportData, loading: loading } = useSelector(
    (state: RootState): { data: any; loading: boolean; error: string | null } =>
      state.getAllAdminUsersExport,
  );

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getAllAdminUsersExportData({ currentPage, pageSize }));
    return () => {
      dispatch(clearAllAdminUsersExportData());
    };
  }, [dispatch, currentPage, pageSize]);

  if (loading) {
    return <Loader />;
  }

  // Access paginated data
  const allUsers = adminUsersExportData?.data || [];
  const totalPages = adminUsersExportData?.last_page || 1;

  const adminUserExportColumns = [
    { header: 'Full Name', accessor: 'full_name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Gender', accessor: 'gender' },
    { header: 'Date of Birth/Incorporation', accessor: 'dob_or_incorporation' },
    { header: 'Aadhaar Number', accessor: 'aadhaar_number' },
    { header: 'PAN Number', accessor: 'pan_number' },
    { header: 'GST Details', accessor: 'gst_details' },
    { header: 'Address Line', accessor: 'address_line' },
    { header: 'City', accessor: 'city' },
    { header: 'State', accessor: 'state' },
    { header: 'Pincode', accessor: 'pincode' },
    { header: 'Status', accessor: 'status' },
    { header: 'Is Verified', accessor: 'is_verified' },
    { header: 'Buddy Type', accessor: 'buddy_type' },
    { header: 'Amount', accessor: 'amount' },
    { header: 'Created At', accessor: 'created_at' },
    { header: 'Updated At', accessor: 'updated_at' },
  ];

  // download user upload csv format
  const downloadCSVFormat = () => {
    try {
      const link = document.createElement('a');
      link.href = '/UserReportFormat/user_upload_format.csv';
      link.download = 'user_upload_format.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('CSV format download started.');
    } catch (err) {
      toast.error('Failed to download CSV format.');
    }
  };

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const res = await dispatch(getAllAdminUsersExportData());
      const allData = res.payload || [];

      const formattedData = allData.map((row: any, index: number) => {
        const rowData: Record<string, any> = {
          serial: index + 1,
        };

        adminUserExportColumns.forEach((col) => {
          const accessor = col.accessor;

          let value = row?.[accessor];

          if (accessor === 'buddy_type') {
            value =
              value === '1'
                ? 'Buddy'
                : value === '2'
                  ? 'Bizbuddy'
                  : value === '3'
                    ? 'Bizbuddy Executive'
                    : 'N/A';
          }

          // Optional: Date formatting
          if (
            ['created_at', 'updated_at', 'dob_or_incorporation'].includes(
              accessor,
            ) &&
            value
          ) {
            try {
              value = format(new Date(value), 'yyyy-MM-dd HH:mm');
            } catch {
              value = value;
            }
          }

          // Optional: fallback for empty
          rowData[col.header] =
            value === null || value === undefined || value === ''
              ? 'N/A'
              : value;
        });

        return rowData;
      });

      exportToExcel(formattedData, 'admin_users');

      // Optional: reset paginated data
      dispatch(getAllAdminUsersExportData({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(
        getAllAdminUsersExportData(),
      ).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getAllAdminUsersExportData({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleNavigate = (id?: any) => {
    if (id) {
      navigate(`/user-master/add-user/${id}`);
    }
  };

  const handleUploadCsv = async () => {
    dispatch(getAllAdminUsersExportData());
  };

  const handleCloseCsvModel = () => {
    setIsUploadModalOpen(false);
    dispatch(getAllAdminUsersExportData({ currentPage, pageSize }));
  };
  const renderActions = (id: number) => {
    const actions = ['edit'];

    return (
      <div className="flex items-center space-x-3.5">
        {actions.map((action) => (
          <ActionIconWithTooltip
            key={action}
            id={id}
            action={action}
            onClick={() => handleNavigate(id)}
            icon={actionIcons[action]}
          />
        ))}
      </div>
    );
  };

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md transition-all duration-1000"
      >
        {[
          { label: 'User Name', value: details?.full_name },
          {
            label: 'Buddy Type',
            value:
              details?.buddy_type === '1'
                ? 'Buddy'
                : details?.buddy_type === '2'
                  ? 'Bizbuddy'
                  : details?.buddy_type === '3'
                    ? 'Bizbuddy Executive'
                    : 'None',
          },
          {
            label: 'Parent Type',
            value: details?.parent_id,
          },
          {
            label: 'Date of Incorporation',
            value: details?.dob_or_incorporation,
          },
          {
            label: 'Email',
            value: roleTitle === 'Admin' ? details?.email : maskEmail(details?.email),
          },
          {
            label: 'Phone',
            value: roleTitle === 'Admin' ? details?.phone : maskPhoneNumber(details?.phone),
          },
          {
            label: 'Aadhaar',
            value: details?.aadhaar_number,
          },
          {
            label: 'Pan',
            value: roleTitle === 'Admin' ? details?.pan_number : maskPanNumber(details?.pan_number),
          },
          {
            label: 'Address',
            value: details?.address_line,
          },
          {
            label: 'State',
            value: details?.state,
          },
          {
            label: 'City',
            value: details?.city,
          },
          {
            label: 'Amount',
            value: details?.amount,
          },
          {
            label: 'Status',
            value: <Badge status={details?.status} type="status" />,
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
        {roleTitle !== 'Accountant' && (
          <div className="flex justify-end">{renderActions(data.id)}</div>
        )}
      </div>
    );
  };

  const columns = [
    ...(roleTitle !== 'Accountant'
      ? [
          {
            header: 'Actions',
            accessor: 'id',
            render: (_: any, row: any) => renderActions(row.id),
          },
        ]
      : []),
    {
      header: 'User Name',
      accessor: 'full_name',
      render: (_: any, row: any) => row?.full_name || '',
    },
    {
      header: 'Buddy Type',
      accessor: 'buddy_type',
      render: (_: any, row: any) =>
        row?.buddy_type === '1'
          ? 'Buddy'
          : row?.buddy_type === '2'
            ? 'Bizbuddy'
            : row?.buddy_type === '3'
              ? 'Bizbuddy Executive'
              : 'None',
    },
    {
      header: 'Parent Type',
      accessor: 'parent_id',
      render: (_: any, row: any) =>
        row?.parent_id === '2' ? 'Bizbuddy' : 'None',
    },
    {
      header: 'Date of Incorporation',
      accessor: 'dob_or_incorporation',
      render: (_: any, row: any) =>
        formatDateDDMMYYYY(row?.dob_or_incorporation) || '',
    },
    {
      header: 'Email',
      accessor: 'email',
      render: (_: any, row: any) => roleTitle === 'Admin' ? row?.email || '' : maskEmail(row?.email) || '',
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (_: any, row: any) => roleTitle === 'Admin' ? row?.phone || '' : maskPhoneNumber(row?.phone) || '',
    },
    {
      header: 'Aadhaar',
      accessor: 'aadhaar_number',
      render: (_: any, row: any) => row?.aadhaar_number || '',
    },
    {
      header: 'Pan',
      accessor: 'pan_number',
      render: (_: any, row: any) => roleTitle === 'Admin' ? row?.pan_number || '' : maskPanNumber(row?.pan_number) || '',
    },
    {
      header: 'Address',
      accessor: 'address_line',
      render: (_: any, row: any) => {
        const address = row?.address_line || '';
        const tooltipId = `tooltip-address-${row?.id}`;
        const shortAddress =
          address.length > 20 ? `${address.slice(0, 20)}...` : address;

        return (
          <>
            <span
              data-tooltip-id={tooltipId}
              data-tooltip-content={address}
              className="cursor-pointer"
            >
              {shortAddress}
            </span>
            <Tooltip
              id={tooltipId}
              place="top"
              className="!text-white !bg-black !text-xs"
            />
          </>
        );
      },
    },
    {
      header: 'State',
      accessor: 'state',
      render: (_: any, row: any) => row?.state || '',
    },
    {
      header: 'City',
      accessor: 'city',
      render: (_: any, row: any) => row?.city || '',
    },
    {
      header: 'Amount',
      accessor: 'amount',
      render: (_: any, row: any) => row?.amount || '',
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (_: any, row: any) => (
        <Badge status={row?.status} type="status" />
      ),
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Users Reports" />
      <div className="flex justify-end">
        <Button
          name="Upload Users"
          icons={<MdFileUpload />}
          onClick={() => setIsUploadModalOpen(true)}
        />

        <Button
          name="Download Format"
          icons={<TiInfoLarge />}
          onClick={downloadCSVFormat}
        />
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
        {/* Desktop Table with Horizontal Scroll */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {Array.isArray(allUsers) && allUsers.length > 0 ? (
            <CustomTable columns={columns} data={allUsers} />
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {Array.isArray(allUsers) && allUsers.length > 0 ? (
            allUsers.map(renderMobileCard)
          ) : (
            <div className="text-center text-gray-500 py-8">No data found</div>
          )}
        </div>
      </div>
      {isUploadModalOpen && (
        <>
          <CustomUploadCsv
            closeModal={() => handleCloseCsvModel()}
            handleUploadCsv={handleUploadCsv}
          />
        </>
      )}
    </>
  );
};

export default UsersReports;
