import React, { useEffect, useState } from 'react';
import { FaPlusCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import Loader from '../../custom';
import Button from '../../custom/Button';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { AppDispatch, RootState } from '../../store/storeRout';
import { getAllLead } from '../../store/slices/getAllLead';
import { deleteLead } from '../../store/slices/deleteLead';
import CustomTable from '../../custom/CustomTable';
import {
  clearCategoryAllocations,
  getAllCategoryAllocations,
} from '../../store/slices/Admin/getAllCategoryAllocations';
import CustomPagination from '../../custom/CustomPagination';
import { actionIcons } from '../../custom/CustomAction';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import CustomExportIcon from '../../custom/CustomExportIcon';
import { authApi } from '../Authentication/api';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import siteConfig from '../../util/siteConfig';
import { exportTableToPdf, getRoleTitle, maskPhoneNumber } from '../../util/commonUtilityFunction';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import { exportToExcel } from '../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';

const ServiceAllocationListing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    buddy_type: '',
  });
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { categories, loading, error } = useSelector(
    (
      state: RootState,
    ): {
      categories: any;
      loading: boolean;
      error: string | null;
    } => state.categoryAllocation,
  );
  //   const { loading: deleteLoading } = useSelector(
  //     (state: RootState) => state.deleteLead,
  //   );

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getAllCategoryAllocations({ currentPage, pageSize }));
    return () => {
      dispatch(clearCategoryAllocations());
    };
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const categoriesDetails = categories?.data || [];
  const totalPages = categories?.last_page || 1;

  const handleNavigate = (id?: any) =>
    navigate(
      id
        ? `/user-master/add-service-allocation/${id}`
        : '/user-master/add-service-allocation',
    );

  const handleDelete = (id: any) => {
    dispatch(deleteLead(id))
      .unwrap()
      .then((msg: any) => {
        // toast.success(msg);
        dispatch(getAllLead());
      })
      .catch((err: any) => toast.error(err || 'Something went wrong!'));
  };

  // Export function to Download Excel
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await authApi.get(
        `${siteConfig.GET_EXPORT_SERVICE_ALLOCATION_DATA}`,
      );
      let allData = fullResponse.data?.data || [];

      // Remove `id` from each object
      allData = allData.map((item: Record<string, any>) => {
        const { id, ...rest } = item;
        return rest;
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

      exportToExcel(formattedData, 'Product_URLs');

      dispatch(getAllCategoryAllocations({ currentPage, pageSize }));
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Failed to export data.');
    }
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
        buddy_type: payload.buddy_type,
        search: value,
      };
      dispatch(getAllCategoryAllocations(params));
    }
  };

  // Export function to Download Pdf
  const handleExportToPdf = async () => {
    try {
      const response = await authApi.get(
        siteConfig.GET_EXPORT_SERVICE_ALLOCATION_DATA,
      );
      const data = response.data?.data;

      const fields = [
        { key: 'user', label: 'User' },
        { key: 'product_category', label: 'Product Category' },
        { key: 'sub_category', label: 'Sub Category' },
        { key: 'product_name', label: 'Product Name' },
        { key: 'portal_url', label: 'Portal URL' },
        { key: 'portal_username', label: 'Portal Username' },
        { key: 'portal_password', label: 'Portal Password' },
        { key: 'created_at', label: 'Created At' },
      ];

      await exportTableToPdf(
        data,
        fields,
        'service-allocation.pdf',
        'landscape',
      );
    } catch (error) {
      console.error(error);
      toast.error('Failed to export PDF.');
    }
  };

  // if (loading) return <Loader />;

  const allFilterOptions = [
    {
      label: 'User Type',
      key: 'buddy_type',
      options: [
        { label: 'Buddy', value: '1' },
        { label: 'Biz Buddy', value: '2' },
        { label: 'Biz Buddy Executive', value: '3' },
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
      buddy_type: payload.buddy_type,
      search: value,
    };
    dispatch(getAllCategoryAllocations(params));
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
            onClick={() =>
              action === 'delete' ? handleDelete(id) : handleNavigate(id)
            }
            icon={actionIcons[action]}
          />
        ))}
      </div>
    );
  };

  const buddyTypeMap: Record<number, string> = {
    1: 'Buddy',
    2: 'Bizbuddy',
    3: 'Bizbuddy Executive',
  };

  const renderMobileCard = (data: any, idx: number) => {
    const details = JSON.parse(data.user_details || '{}');
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {[
          { label: 'Full Name', value: details.full_name },
          { label: 'Phone', value: roleTitle === 'Admin' ? details.phone : maskPhoneNumber(details.phone) },
          { label: 'Email', value: details.email },
          {
            label: 'Buddy Type',
            value: details.buddy_type ? buddyTypeMap[details.buddy_type] : '',
          },
          { label: 'Remarks', value: data.remarks },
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
      header: 'Full Name',
      accessor: 'user_full_name', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = JSON.parse(row.user_details);
          return details.full_name || '';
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
          const details = JSON.parse(row.user_details);
          return roleTitle === 'Admin' ? details.phone : maskPhoneNumber(details.phone);
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Email',
      accessor: 'user_email', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = JSON.parse(row.user_details);
          return details.email || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Buddy Type',
      accessor: 'user_buddy_type', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = JSON.parse(row.user_details);
          return details.buddy_type ? buddyTypeMap[details.buddy_type] : '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Remarks',
      accessor: 'remarks',
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Allocation Listing" />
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
            name="Add Service To New User"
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
          {Array.isArray(categoriesDetails) && (
            <CustomTable columns={columns} data={categoriesDetails} />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {Array.isArray(categoriesDetails) &&
            categoriesDetails.map(renderMobileCard)}
        </div>
      </div>
    </>
  );
};

export default ServiceAllocationListing;
