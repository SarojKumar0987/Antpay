import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import CustomTable from '../../custom/CustomTable';
import {
  clearAllCommissionData,
  getAllCommissionData,
} from '../../store/slices/Admin/getAllCommission';
import { deleteCommission } from '../../store/slices/Admin/deleteCommission';
import CustomPagination from '../../custom/CustomPagination';
import { actionIcons } from '../../custom/CustomAction';
import Notice from '../../custom/Notice';
import CustomExportIcon from '../../custom/CustomExportIcon';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { exportToExcel, getRoleTitle } from '../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';
import Swal from 'sweetalert2';

const CommissionList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = React.useState<any>('');
  const [showAllFilters, setShowAllFilters] = React.useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = React.useState(false);
  const [filters, setFilters] = React.useState({
    product_category: '',
    product_sub_category: '',
    commission_type: '',
  });
  const [SearchTerm, setSearchTerm] = React.useState<string>('');

  const {
    data: allCommissionData,
    loading,
    error,
  } = useSelector((state: RootState) => state.getAllCommission);

  function getIsAdmin() {
    return localStorage.getItem('user_type') === '2';
  }

  const roleTitle = getRoleTitle();

  React.useEffect(() => {
    dispatch(getAllCommissionData({ currentPage, pageSize }));
    return () => {
      dispatch(clearAllCommissionData());
    };
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const commissionDetails = allCommissionData?.data || [];
  const totalPages = allCommissionData?.data?.last_page || 1;

  const handleNavigate = (id?: any) =>
    navigate(
      id
        ? `/commission-master/commission/${id}`
        : '/commission-master/commission',
    );

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getAllCommissionData()); // No pagination
      const allData = fullResponse?.payload?.data?.data || [];
      // Filter out "Actions" and "Status" columns
      const exportableColumns = columns.filter(
        (col: any) => col.header !== 'Actions',
      );

      // Build the formatted data
      const formattedData = allData.map((row: any, index: number) => {
        const rowData: Record<string, any> = {
          'Serial No': index + 1,
        };
        exportableColumns.forEach((col: any) => {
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

      exportToExcel(formattedData, 'commission-slab');
      dispatch(getAllCommissionData({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(getAllCommissionData()).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getAllCommissionData({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = (id: any) => {
    dispatch(deleteCommission(id))
      .unwrap()
      .then((msg: any) => {
        // toast.success(msg);
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: msg,
          showConfirmButton: true,
          timer: 1500,
        });
      })
      .catch((err: any) => toast.error(err || 'Something went wrong!'));

    dispatch(getAllCommissionData({ currentPage, pageSize }));
  };
  const applyFilters = () => {
    const payload = {
      ...filters,
      dateRange,
    };
    const [start_date, end_date] = dateRange.split(' to ');
    const value = SearchTerm.length >= 3 ? SearchTerm : '';
    dispatch(
      getAllCommissionData({
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        commission_type: payload?.commission_type,
        product_category: payload?.product_category,
        product_sub_category: payload?.product_sub_category,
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
      const [start_date, end_date] = dateRange.split(' to ');
      dispatch(
        getAllCommissionData({
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          commission_type: payload?.commission_type,
          product_category: payload?.product_category,
          product_sub_category: payload?.product_sub_category,
          search: value,
        }),
      );
    }
  };

  const renderActions = (id: any) => {
    const actions = [
      { name: 'edit', condition: true },
      { name: 'delete', condition: roleTitle === 'Admin' },
    ];
    return (
      <div className="flex items-center space-x-3.5">
        {actions
          .filter((action) => action.condition)
          .map((action) => (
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
  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  //! Pendind: Commision Rangee
  const allFilterOptions = [
    {
      label: 'Product Category',
      key: 'product_category',
    },
    {
      label: 'Product Sub Category',
      key: 'product_sub_category',
    },
    {
      label: 'Commission Type',
      key: 'commission_type',
      options: [
        { label: 'Fixed', value: 'fixed' },
        { label: 'Percentage', value: 'percentage' },
      ],
    },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 3);

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {[
          {
            label: 'Product Category',
            value: details.product_category,
          },
          {
            label: 'Product Sub Category',
            value: details.product_sub_category,
          },
          { label: 'Product Name', value: details.product_name },
          { label: 'Range From', value: details.txn_range_from },
          { label: 'Range To', value: details.txn_range_to },
          {
            label: 'Commission Type',
            value: details.commission_type === 'fixed' ? 'Fixed' : 'Percentage',
          },
          { label: 'Commission Value', value: details.commission_value },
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

  const columns: any = [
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
      header: 'Product Category',
      accessor: 'product_category', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.product_category || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Product Sub Category',
      accessor: 'product_sub_category', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.product_sub_category || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Product Name',
      accessor: 'product_name', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.product_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Range From',
      accessor: 'txn_range_from',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.txn_range_from || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Range To',
      accessor: 'txn_range_to',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.txn_range_to || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Commission Type',
      accessor: 'commission_type',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.commission_type === 'fixed' ? 'Fixed' : 'Percentage';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Commission Value',
      accessor: 'commission_value',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.commission_value || '';
        } catch {
          return '';
        }
      },
    },
  ];

  return (
    <>
      <Breadcrumb pageName="Commission Listing" />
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
          {roleTitle === 'Admin' && (
            <Button
              name="Add Commission"
              icons={<FaPlusCircle />}
              onClick={() => handleNavigate()}
            />
          )}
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
            <Notice message="Loading Commision" />
          ) : Array.isArray(commissionDetails) &&
            commissionDetails.length > 0 ? (
            <CustomTable columns={columns} data={commissionDetails} />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {loading ? (
            <Notice message="Loading Commision" />
          ) : Array.isArray(commissionDetails) &&
            commissionDetails.length > 0 ? (
            commissionDetails.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default CommissionList;
