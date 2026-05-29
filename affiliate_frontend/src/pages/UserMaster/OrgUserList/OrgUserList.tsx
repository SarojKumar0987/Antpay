import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import { useNavigate } from 'react-router-dom';
import Loader from '../../../custom';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import Button from '../../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import {
  clearOrgUserList,
  getOrgUserList,
} from '../../../store/slices/Admin/getOrgUserList';
import CustomTable from '../../../custom/CustomTable';
import Badge from '../../../custom/Badge';
import CustomPagination from '../../../custom/CustomPagination';
import { actionIcons } from '../../../custom/CustomAction';
import toast from 'react-hot-toast';
import CustomExportIcon from '../../../custom/CustomExportIcon';
import exportExcel from '../../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import ActionIconWithTooltip from '../../../custom/ActionIconWithTooltip';
import Notice from '../../../custom/Notice';
import CustomFilter from '../../../custom/CustomFilter';
import CustomSearch from '../../../custom/CustomSearch';
import {
  exportToExcel,
  getRoleTitle,
  maskPhoneNumber,
} from '../../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { deleteOrgUser } from '../../../store/slices/Admin/deleteOrgUser';

const OrgUserList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    gender: '',
    status: '',
    department: '',
  });
  const [searchTerm, setSearchTerm] = useState<string>('');

  const {
    data: orgUserData,
    loading,
    error,
  } = useSelector((state: RootState) => state.getOrgUser);

  const roleTitle = getRoleTitle();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        await dispatch(getOrgUserList({ currentPage, pageSize })).unwrap();
      } catch (error: any) {
        toast.error(
          error || 'Something went wrong.',
        );
      }
    };

    fetchUsers();

    return () => {
      dispatch(clearOrgUserList());
    };
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const users = orgUserData?.data || [];
  const totalPages = orgUserData?.last_page || 1;

  // if (loading) {
  //   return <Loader />;
  // }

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
    const orgUserId = id;
    navigate(
      orgUserId ? `/org-master/add-user/${orgUserId}` : '/org-master/add-user',
    );
  };

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getOrgUserList()); // No pagination
      const allData = fullResponse.payload || [];
      // Filter out "Actions" and "Status" columns
      const exportableColumns = columns.filter(
        (col) => col.header !== 'Actions',
      );

      // Build the formatted data
      const formattedData = allData.map((row: any, index: number) => {
        const rowData: Record<string, any> = {
          'Serial No': index + 1,
        };
        exportableColumns.forEach((col) => {
          try {
            const cellValue = col.render
              ? col.render(null, row)
              : row[col.accessor];
            rowData[col.header] =
              typeof cellValue === 'string' || typeof cellValue === 'number'
                ? cellValue
                : ''; // Avoid objects like JSX
          } catch {
            rowData[col.header] = '';
          }
        });
        return rowData;
      });

      exportToExcel(formattedData, 'Organization_Users');
      dispatch(getOrgUserList({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(getOrgUserList()).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getOrgUserList({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = async (id: any) => {
    dispatch(deleteOrgUser(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        dispatch(getOrgUserList({ currentPage, pageSize }));
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const renderActions = (id: number) => {
    const actions = ['edit', 'delete'];

    return (
      <div className="flex items-center space-x-3.5">
        {actions.map((action) => (
          <ActionIconWithTooltip
            key={action}
            id={id}
            action={action}
            onClick={() =>
              action === 'delete' ? handleDelete(id) : handleNavigate(id)
            }
            icon={actionIcons[action]}
          />
        ))}
      </div>
    );
  };

  const allFilterOptions = [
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
    {
      label: 'Department',
      key: 'department',
      options: [
        { label: 'Support Executive', value: '2' },
        { label: 'Accounts', value: '3' },
      ],
    },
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
      department: payload.department,
      search: value,
    };
    dispatch(getOrgUserList(params));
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
            label: 'Joining Date',
            value: formatDate(details?.date_of_joining),
          },
          { label: 'Employee ID', value: details?.employee_id },
          { label: 'Department', value: details?.department },
          { label: 'Designation', value: details?.designation },
          { label: 'Phone', value: roleTitle === 'Admin' ? details?.phone : maskPhoneNumber(details?.phone) },
          { label: 'Email', value: details?.email },
          { label: 'Gender', value: details?.gender },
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
        <div className="flex justify-end">{renderActions(data.id)}</div>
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
      const params = {
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        gender: payload.gender,
        status: payload.status,
        department: payload.department,
        search: value,
      };
      dispatch(getOrgUserList(params));
    }
  };

  const columns = [
    {
      header: 'Actions',
      accessor: 'id',
      render: (_: any, row: any) => renderActions(row.id),
    },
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
      header: 'Joining Date',
      accessor: 'date_of_joining', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return formatDate(details?.date_of_joining) || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Employee ID',
      accessor: 'employee_id', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.employee_id || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Department',
      accessor: 'department', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.department || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Designation',
      accessor: 'designation', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.designation;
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
          return roleTitle === 'Admin' ? details.phone : maskPhoneNumber(details.phone);
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Email',
      accessor: 'email', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.email;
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
      header: 'Status',
      accessor: 'status',
      render: (_: any, row: any) => (
        <Badge status={row?.status} type="status" />
      ),
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Organization User List" />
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
            <Notice type="info" message="Loading data" />
          ) : Array.isArray(dataToView) && dataToView.length > 0 ? (
            <CustomTable columns={columns} data={dataToView} />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {loading ? (
            <Notice type="info" message="loadinf data" />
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

export default OrgUserList;
