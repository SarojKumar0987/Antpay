import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useNavigate } from 'react-router-dom';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import Badge from '../../custom/Badge';
import { clearSubUserDetails, getSubUser } from '../../store/slices/getSubUser';
import { actionIcons } from '../../custom/CustomAction';
import Notice from '../../custom/Notice';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { FaFilter } from 'react-icons/fa6';
import { maskPhoneNumber } from '../../util/commonUtilityFunction';

const SubUserList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = React.useState<any>('');
  const [SearchTerm, setSearchTerm] = React.useState<string>('');
  const [showAllFilters, setShowAllFilters] = React.useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = React.useState(false);
  const [filters, setFilters] = React.useState({
    state: '',
    city: '',
    status: '',
    gender: '',
  });
  const {
    subUserDetails = [],
    loading,
    error,
  } = useSelector(
    (
      state: RootState,
    ): {
      subUserDetails: any;
      loading: boolean;
      error: string | null;
    } => state.subUser,
  );

  useEffect(() => {
    dispatch(getSubUser({ currentPage, pageSize }));
    return () => {
      dispatch(clearSubUserDetails());
    };
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const subUsers = subUserDetails?.data?.data || {};
  const totalPages = subUserDetails?.data?.last_page || 1;

  // format date string to DD-MM-YYYY
  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = date.getUTCFullYear();
    return `${day}-${month}-${year}`;
  };

  const dataToView = Array.isArray(subUsers) ? subUsers : [];

  const handleNavigate = (id?: any) => {
    navigate(id ? `/add-sub-user/${id}` : '/add-sub-user');
  };

  const renderActions = (id: any) => {
    return (
      <div className="flex items-center space-x-3.5">
        {['edit'].map((action) => (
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
                ? 'Biz Buddy'
                : data.buddy_type === '3'
                ? 'Biz Buddy Executive'
                : '',
          },
          {
            label: 'Registration Date',
            value: formatDate(details?.created_at),
          },
          { label: 'Phone', value: maskPhoneNumber(details?.phone) },
          {
            label: 'Status',
            value: <Badge status={details?.status} type="status" />,
          },
          { label: 'Email', value: details?.email },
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
        <div className="flex justify-end">{renderActions(data.id)}</div>
      </div>
    );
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
      header: 'User Type',
      accessor: 'buddy_type', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.buddy_type === '1'
            ? 'Buddy'
            : details?.buddy_type === '2'
            ? 'Biz Buddy'
            : details?.buddy_type === '3'
            ? 'Biz Buddy Executive'
            : '';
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
          return maskPhoneNumber(details?.phone) || '';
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

  const allFilterOptions = [
    {
      label: 'Status',
      key: 'status',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inctive', value: 'inactive' },
      ],
    },
    {
      label: 'Gender',
      key: 'gender',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' },
      ],
    },
    {
      label: 'City',
      key: 'city',
    },
    {
      label: 'State',
      key: 'state',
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
    const [start_date, end_date] = dateRange.split(' to ');
    dispatch(
      getSubUser({
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        city: payload?.city,
        state: payload?.state,
        status: payload?.status,
        gender: payload?.gender,
        search: value,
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
      const value = SearchTerm.length >= 3 ? SearchTerm : '';
      const [start_date, end_date] = dateRange.split(' to ');
      dispatch(
        getSubUser({
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          city: payload?.city,
          state: payload?.state,
          status: payload?.status,
          gender: payload?.gender,
          search: value,
        }),
      );
    }
  };

  return (
    <>
      <Breadcrumb pageName="Sub User List" />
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
        <CustomSearch value={SearchTerm} onChange={handleSearchChange} />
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
        />
      </div>

      <div className="flex flex-col gap-10">
        {/* Desktop Table with Horizontal Scroll */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {loading ? (
            <Notice message="Loading Users.." type="info" />
          ) : Array.isArray(dataToView) && dataToView.length > 0 ? (
            <CustomTable columns={columns} data={dataToView} />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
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

export default SubUserList;
