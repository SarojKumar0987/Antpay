import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useNavigate } from 'react-router-dom';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import {
  clearUserMasterDetails,
  getUserMasterDetails,
} from '../../store/slices/Admin/getUserMasterDetails';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import { deleteAdminBuddyUser } from '../../store/slices/Admin/deleteAdminBuddyUser';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import Badge from '../../custom/Badge';
import { actionIcons } from '../../custom/CustomAction';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import CustomExportIcon from '../../custom/CustomExportIcon';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import {
  exportTableToPdf,
  formatDateDDMMYYYY,
  getRoleTitle,
  maskEmail,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';
import Notice from '../../custom/Notice';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import { exportToExcel } from '../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';

const UserMasterList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    gender: '',
    status: '',
    userType: '',
    state: '',
    city: '',
  });
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const {
    userMasterDetails = [],
    loading,
    error,
  } = useSelector(
    (
      state: RootState,
    ): {
      userMasterDetails: any;
      loading: boolean;
      error: string | null;
    } => state.userMasterDetails,
  );

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getUserMasterDetails({ currentPage, pageSize }));
    return () => {
      dispatch(clearUserMasterDetails());
    };
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const users = userMasterDetails?.data?.data || [];
  const totalPages = userMasterDetails?.data?.last_page || 1;

  // format date string to DD-MM-YYYY
  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = date.getUTCFullYear();
    return `${day}-${month}-${year}`;
  };

  const dataToView = Array.isArray(users) ? users : [];

  const handleNavigate = (id?: any) => {
    navigate(id ? `/user-master/add-user/${id}` : '/user-master/add-user');
  };

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await authApi.get(
        `${siteConfig.GET_EXPORT_USER_DATA}`,
      );
      let allData = fullResponse.data?.data || [];

      // Remove `id` from each object
      allData = allData.map((item: Record<string, any>) => {
        const {
          id,
          address_proof,
          identity_proof,
          profile_logo,
          type_id,
          buddy_type,
          parent_id,
          ...rest
        } = item;
        // Map buddy_type to label
        const buddyTypeLabel =
          buddy_type === '1'
            ? 'Buddy'
            : buddy_type === '2'
            ? 'Bizbuddy'
            : buddy_type === '3'
            ? 'Bizbuddy Executive'
            : 'Unknown';
        const buddyParentLabel = parent_id === 2 ? 'Bizbuddy' : 'Unknown';
        return {
          ...rest,
          buddy_type: buddyTypeLabel, // override with label
          buddy_parent: buddyParentLabel, // override with label
        };
      });

      if (!allData.length) {
        toast.error('No data to export.');
        return;
      }

      // Dynamically pick headers from first row keys
      const headers = Object.keys(allData[0]);

      // Build formatted data (optional: add Serial No if needed)
      const formattedData = allData.map((row: any, index: number) => {
        const rowData: Record<string, any> = {
          Serial_No: index + 1,
        };

        headers.forEach((key) => {
          rowData[key] = row[key] ?? '';
        });

        return rowData;
      });

      exportToExcel(formattedData, 'users_data');
      dispatch(getUserMasterDetails({ currentPage, pageSize }));
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Failed to export data.');
    }
  };

  // Export function to Download Pdf
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await authApi.get(siteConfig.GET_EXPORT_USER_DATA);
      let allData = fullResponse.data?.data || [];

      // Transform the data (same as Excel logic)
      allData = allData.map((item: Record<string, any>) => {
        const {
          id,
          address_proof,
          identity_proof,
          profile_logo,
          type_id,
          buddy_type,
          parent_id,
          dob_or_incorporation,
          ...rest
        } = item;

        const buddyTypeLabel =
          buddy_type === '1'
            ? 'Buddy'
            : buddy_type === '2'
            ? 'Bizbuddy'
            : buddy_type === '3'
            ? 'Bizbuddy Executive'
            : 'Unknown';

        const buddyParentLabel = parent_id === 2 ? 'Bizbuddy' : 'Unknown';
        const formattedDateOfIncorporation =
          formatDateDDMMYYYY(dob_or_incorporation);

        return {
          ...rest,
          formattedDateOfIncorporation,
          buddy_type: buddyTypeLabel,
          buddy_parent: buddyParentLabel,
        };
      });

      if (!allData.length) {
        toast.error('No data to export.');
        return;
      }

      // Build fields dynamically from keys of first object
      const headers = Object.keys(allData[0]);

      const fields = [
        ...headers.map((key) => ({
          key,
          label: key
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase()), // Pretty label
        })),
      ];

      // Add serial number to each row
      const formattedData = allData.map((row: any, index: number) => ({
        serial_no: index + 1,
        ...row,
      }));

      await exportTableToPdf(
        formattedData,
        fields,
        'user-data.pdf',
        'landscape',
      );
      dispatch(getUserMasterDetails({ currentPage, pageSize }));
    } catch (error) {
      console.error(error);
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = async (userId: any) => {
    dispatch(deleteAdminBuddyUser(userId))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        // navigate('/user-master/listing');
        dispatch(getUserMasterDetails({ currentPage, pageSize }));
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const allFilterOptions = [
    {
      label: 'User Type',
      key: 'userType',
      options: [
        { label: 'Buddy', value: '1' },
        { label: 'Biz Buddy', value: '2' },
        { label: 'Biz Buddy Executive', value: '3' },
      ],
    },
    {
      label: 'Status',
      key: 'status',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
    {
      label: 'Gender',
      key: 'gender',
      options: [
        { label: 'Male', value: 'Male' },
        { label: 'Female', value: 'Female' },
        { label: 'Other', value: 'Other' },
      ],
    },
    { label: 'City', key: 'city' },
    { label: 'State', key: 'state' },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 3);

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
      gender: payload.gender,
      status: payload.status,
      city: payload.city,
      state: payload.state,
      buddy_type: payload.userType,
      search: value,
    };

    dispatch(getUserMasterDetails(params));
  };

  const renderActions = (id: number) => {
    const actions = [
      { name: 'edit', condition: true },
      { name: 'delete', condition: roleTitle === 'Admin' },
    ];

    return (
      <div className="flex items-center space-x-3.5">
        {actions.filter((action) => action.condition).map((action) => (
          <ActionIconWithTooltip
            key={action.name}
            id={id}
            action={action.name}
            onClick={() =>
              action.name === 'delete' ? handleDelete(id) : handleNavigate(id)
            }
            icon={actionIcons[action.name]}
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
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {[
          { label: 'Name', value: details?.full_name },
          {
            label: 'User Type',
            value:
              details?.buddy_type === '1'
                ? 'Buddy'
                : data.buddy_type === '2'
                ? 'Bizbuddy'
                : data.buddy_type === '3'
                ? 'Bizbuddy Executive'
                : '',
          },
          {
            label: 'Registration Date',
            value: formatDate(details?.created_at),
          },
          {
            label: 'Phone',
            value:
              roleTitle === 'Support Executive' || roleTitle === 'Accountant'
                ? maskPhoneNumber(details?.phone)
                : details?.phone,
          },
          {
            label: 'Status',
            value: <Badge status={details?.status} type="status" />,
          },
          {
            label: 'Email',
            value:
              roleTitle === 'Support Executive' || roleTitle === 'Accountant'
                ? maskEmail(details?.email)
                : details?.email,
          },
          { label: 'Gender', value: details?.gender },
          { label: 'City', value: details?.city },
          { label: 'State', value: details?.state },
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

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      const payload = {
        ...filters,
        dateRange,
      };
      const [start_date, end_date] = dateRange.split(' to ');
      dispatch(
        getUserMasterDetails({
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          gender: payload.gender,
          status: payload.status,
          city: payload.city,
          state: payload.state,
          buddy_type: payload.userType,
          search: value,
        }),
      );
    }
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
      header: 'Name',
      accessor: 'full_name', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.full_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'User Type',
      accessor: 'buddy_type', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.buddy_type === '1'
            ? 'Buddy'
            : details?.buddy_type === '2'
            ? 'Biz Buddy'
            : 'Biz Buddy Executive';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Registration Date',
      accessor: 'created_at', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return formatDate(details?.created_at) || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Phone',
      accessor: 'phone', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Support Executive' || roleTitle === 'Accountant'
            ? maskPhoneNumber(details?.phone)
            : details?.phone || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (_: any, row: any) => (
        <Badge status={row?.status} type="status" />
      ),
    },
    {
      header: 'Email',
      accessor: 'email', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Support Executive' || roleTitle === 'Accountant'
            ? maskEmail(details.email)
            : details.email;
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Gender',
      accessor: 'gender', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.gender;
        } catch {
          return '';
        }
      },
    },
    {
      header: 'City',
      accessor: 'city', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.city;
        } catch {
          return '';
        }
      },
    },
    {
      header: 'State',
      accessor: 'state', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.state;
        } catch {
          return '';
        }
      },
    },
  ];

  return (
    <>
      <Breadcrumb pageName="User Master List" />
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
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <CustomSearch value={searchTerm} onChange={handleSearchChange} />
        <div className="flex flex-wrap justify-between sm:justify-start items-center w-full sm:w-auto">
          {/* Custom Toggle Filter Switch */}
          <Button
            name={isFilterVisible ? 'Hide Filters' : 'Show Filters'}
            icons={<FaFilter />}
            onClick={() => setIsFilterVisible((prev) => !prev)}
          />
          <Button
            name="Add New"
            icons={<FaPlusCircle />}
            onClick={() => handleNavigate()}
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
        {/* Desktop Table with Horizontal Scroll */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {loading ? (
            <Notice type="info" message="User Data Loading" />
          ) : Array.isArray(dataToView) && dataToView.length > 0 ? (
            <CustomTable columns={columns} data={dataToView} />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {loading ? (
            <Notice message="User Data Loading..." type="info" />
          ) : Array.isArray(dataToView) && dataToView.length > 0 ? (
            dataToView.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default UserMasterList;
