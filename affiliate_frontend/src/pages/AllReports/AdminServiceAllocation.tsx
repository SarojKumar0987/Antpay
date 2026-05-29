import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminServiceAllocationDetails } from '../../store/slices/Admin/getAdminServiceAllocation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/storeRout';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import CustomPagination from '../../custom/CustomPagination';
import Notice from '../../custom/Notice';
import CustomTable from '../../custom/CustomTable';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../custom/CustomAction';
import Button from '../../custom/Button';
import { FaFilter } from 'react-icons/fa6';
import { getRoleTitle, maskPhoneNumber } from '../../util/commonUtilityFunction';

const AdminServiceAllocation: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleNavigate = (id?: any) => {
    navigate(`/user-master/add-service-allocation/${id}`);
  };
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    sub_category: '',
    application_format: '',
    service_allocation: '',
    buddy_type: '',
  });
  const [searchTerm, setSearchTerm] = useState<string>('');
  const serviceAllocationState: any = useSelector(
    (state: RootState) => state.adminServiceAllocation,
  );

  const data =
    serviceAllocationState?.adminServiceAllocationDetails?.data?.data || [];

  const totalPages =
    serviceAllocationState?.adminServiceAllocationDetails?.data?.last_page || 1;
  const loading = serviceAllocationState.loading || false;

  const roleTitle = getRoleTitle();

  React.useEffect(() => {
    dispatch(getAdminServiceAllocationDetails({ currentPage, pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const buildFilterParams = () => {
    const params: any = {};
    if (filters.buddy_type) params.buddy_type = filters.buddy_type;
    return params;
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

  const columns = [
    ...(roleTitle !== 'Accountant'
      ? [
          {
            header: 'Actions',
            accessor: 'id',
            render: (_: any, row: any) => renderActions(row.user_id),
          },
        ]
      : []),
    {
      header: 'User Name',
      accessor: 'user name',
      render: (_: any, row: any) => row['user name'] || '',
    },
    {
      header: 'Phone',
      accessor: 'user phone',
      render: (_: any, row: any) => roleTitle === 'Admin' ? row['user phone'] || '' : maskPhoneNumber(row['user phone']) || '',
    },
    {
      header: 'Buddy Type',
      accessor: 'buddy_type',
      render: (_: any, row: any) => row?.buddy_type || '',
    },
    {
      header: 'Assigned By',
      accessor: 'assigned_by',
      render: (_: any, row: any) => row?.assigned_by || '',
    },
    {
      header: 'Categories Allocated',
      accessor: 'no of categorie allocated',
      render: (_: any, row: any) => row['no of categorie allocated'] || '',
    },
    {
      header: 'Products Allocated',
      accessor: 'no of products allocated',
      render: (_: any, row: any) => row['no of products allocated'] || '',
    },
  ];

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className={`mb-6 rounded-lg border p-6 shadow-md transition-all duration-1000
                        : 'bg-white dark:border-strokedark dark:bg-boxdark'
                    }`}
      >
        {[
          { label: 'User Name', value: details['User Name'] },
          { label: 'Phone', value: roleTitle === 'Admin' ? details['user phone'] : maskPhoneNumber(details['user phone']) },
          { label: 'Buddy Type', value: details?.buddy_type || 'N/A' },
          { label: 'Assigned By', value: details?.assigned_by || 'N/A' },
          {
            label: 'Categories Allocated',
            value: details['no of categorie allocated'] || 'N/A',
          },
          {
            label: 'Products Allocated',
            value: details['no of products allocated'] || 'N/A',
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
          <div className="flex justify-end">{renderActions(data.user_id)}</div>
        )}
      </div>
    );
  };

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = async () => {
    const value = searchTerm.length >= 3 ? searchTerm : '';
    const params = buildFilterParams();
    dispatch(
      getAdminServiceAllocationDetails({
        search: value,
        currentPage,
        pageSize,
        ...params,
      }),
    );
  };

  const allFilterOptions = [
    {
      label: 'Byddy Type',
      key: 'buddy_type',
      options: [
        { label: 'Buddy', value: '1' },
        { label: 'Bizbuddy', value: '2' },
      ],
    },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 4);

  const handleMoreFilters = () => {
    setShowAllFilters((prev) => !prev);
  };

  return (
    <div>
      <Breadcrumb pageName="Service Allocation" />

      {isFilterVisible && (
        <div>
          <CustomFilter
            dateOption={false}
            allFilterOptions={allFilterOptions.length}
            filters={filterOptions}
            filterValues={filters}
            onFieldChange={handleFieldChange}
            onApply={applyFilters}
            onMore={handleMoreFilters}
          />
        </div>
      )}

      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <div>
          <CustomSearch
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              if (value.length >= 3 || value.length === 0) {
                const params = buildFilterParams();
                dispatch(
                  getAdminServiceAllocationDetails({
                    search: value,
                    currentPage,
                    pageSize,
                    ...params,
                  }),
                );
              }
            }}
          />
        </div>
         <div className="flex flex-wrap justify-between sm:justify-start items-center w-full sm:w-auto">
          {/* Custom Toggle Filter Switch */}
          <Button
            name={isFilterVisible ? 'Hide Filters' : 'Show Filters'}
            icons={<FaFilter />}
            onClick={() => setIsFilterVisible((prev) => !prev)}
          />
        </div>
      </div>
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

      <div className="flex flex-col gap-10">
        {/* Desktop Table with Horizontal Scroll */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {loading ? (
            <Notice type="info" message="Loading..." />
          ) : Array.isArray(data) && data.length > 0 ? (
            <CustomTable
              columns={columns}
              data={data}
              rowClassName={(row) => `transition-all duration-1000 `}
            />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {loading ? (
            <Notice type="info" message="Loading..." />
          ) : Array.isArray(data) && data.length > 0 ? (
            data.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminServiceAllocation;
