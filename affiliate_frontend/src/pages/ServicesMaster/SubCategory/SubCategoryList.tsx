import React, { useEffect } from 'react';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import Button from '../../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../../store/slices/Admin/getProductSubCategories';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../../store/slices/Admin/getProductCategories';
import Loader from '../../../custom';
import toast from 'react-hot-toast';
import CustomTable from '../../../custom/CustomTable';
import Badge from '../../../custom/Badge';
import { deleteProductSubCategory } from '../../../store/slices/Admin/deleteProductSubCat';
import Swal from 'sweetalert2';
import CustomPagination from '../../../custom/CustomPagination';
import { actionIcons } from '../../../custom/CustomAction';
import 'react-tooltip/dist/react-tooltip.css';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import ActionIconWithTooltip from '../../../custom/ActionIconWithTooltip';
import Notice from '../../../custom/Notice';
import CustomFilter from '../../../custom/CustomFilter';
import CustomExportIcon from '../../../custom/CustomExportIcon';
import exportExcel from '../../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import CustomSearch from '../../../custom/CustomSearch';
import {
  exportToExcel,
  getRoleTitle,
} from '../../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';

const SubCategoryList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = React.useState<any>('');
  const [showAllFilters, setShowAllFilters] = React.useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = React.useState(false);
  const [filters, setFilters] = React.useState({
    credit_score_required: '',
    status: '',
    sub_category: '',
    category: '',
  });
  const [subCategoryOptions, setSubCategoryOptions] = React.useState<
    { label: string; value: string }[]
  >([]);

  const { productSubCategoriesDetails, loading, error } = useSelector(
    (
      state: RootState,
    ): {
      productSubCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productSubCategories,
  );

  const productCategoriesState = useSelector(
    (state: RootState) => state.productCategories,
  );

  const newId = location.state?.newId || null;
  const [highlightedId, setHighlightedId] = React.useState<number | null>(
    newId,
  );
  const [fadeOutId, setFadeOutId] = React.useState<number | null>(null);
  const [SearchTerm, setSearchTerm] = React.useState<string>('');

  const roleTitle = getRoleTitle();

  const product_category =
    productCategoriesState.productCategoriesDetails || [];
  const product_sub_category = productSubCategoriesDetails?.data || [];

  const categoryOptions = Array.from(
    new Map(
      (Array.isArray(product_category) ? product_category : []).map(
        (p: any) => [
          p.id,
          { label: p.product_category, value: p.product_category },
        ],
      ),
    ).values(),
  );
  // const subCategoryOptions = Array.from(
  //   new Map(
  //     (Array.isArray(product_sub_category) ? product_sub_category : []).map((p: any) => [p.id, { label: p.sub_category, value: p.product_sub_category }])
  //   ).values()
  // );

  useEffect(() => {
    dispatch(getProductSubCategoriesDetails({ currentPage, pageSize })).then(
      (res: any) => {
        const originalData = res?.payload?.data || [];
        const options = Array.from(
          new Map(
            originalData.map((p: any) => [
              p.id,
              {
                label: p.sub_category,
                value: p.product_sub_category,
              },
            ]),
          ).values(),
        ) as { label: string; value: string }[];
        setSubCategoryOptions(options);
      },
    );

    return () => {
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch, currentPage, pageSize]);

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
    };
  }, [dispatch]);

  useEffect(() => {
    if (highlightedId) {
      const fadeTimer = setTimeout(() => setFadeOutId(highlightedId), 5000); // Start fade after 1s
      const clearTimer = setTimeout(() => {
        setHighlightedId(null);
        setFadeOutId(null);
      }, 3000); // Fully remove after fade duration (1s more)

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(clearTimer);
      };
    }
  }, [highlightedId]);

  // Access paginated data
  const productSubCategories = productSubCategoriesDetails?.data || [];
  const totalPages = productSubCategoriesDetails?.last_page || 1;

  const allFilterOptions = [
    {
      label: 'Product Category',
      key: 'category',
      options: categoryOptions,
    },
    {
      label: 'Product Sub Category',
      key: 'sub_category',
      options: subCategoryOptions,
    },
    {
      label: 'Credit Score',
      key: 'credit_score_required',
      options: [
        { label: 'Required', value: 'required' },
        { label: 'Not Required', value: 'not_required' },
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
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 3);

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const payload = {
      ...filters,
      dateRange,
    };
    const [start_date, end_date] = dateRange.split(' to ');

    dispatch(
      getProductSubCategoriesDetails({
        currentPage,
        pageSize,
        startDate: start_date,
        endDate: end_date,
        credit_score_required: payload?.credit_score_required,
        status: payload?.status,
        category: payload.category,
        sub_category: payload.sub_category,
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
        getProductSubCategoriesDetails({
          search: value,
          currentPage,
          pageSize,
          startDate: start_date,
          endDate: end_date,
          credit_score_required: payload?.credit_score_required,
          status: payload?.status,
        }),
      );
    }
  };

  const handleNavigate = (id?: any) => {
    navigate(
      id
        ? `/service-master/sub-category/${id}`
        : `/service-master/sub-category`,
    );
  };

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getProductSubCategoriesDetails()); // No pagination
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

      exportToExcel(formattedData, 'product_sub_categories');
      dispatch(getProductSubCategoriesDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(
        getProductSubCategoriesDetails(),
      ).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getProductSubCategoriesDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = async (id: any) => {
    dispatch(deleteProductSubCategory(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        // navigate('/service-master/sub-category-list');
        dispatch(getProductSubCategoriesDetails({ currentPage, pageSize }));
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const renderActions = (id: number) => {
    const actions = [
      { name: roleTitle === 'Accountant' ? 'view' : 'edit', condition: true },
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

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className={`mb-6 rounded-lg border p-6 shadow-md transition-all duration-1000 ${
          highlightedId === data.id
            ? fadeOutId === data.id
              ? 'bg-green-50 border-green-300 dark:bg-green-800' // fading out
              : 'bg-green-100 border-green-400 dark:bg-green-900' // initial highlight
            : 'bg-white dark:border-strokedark dark:bg-boxdark'
        }`}
      >
        {[
          { label: 'Product Sub Category', value: details.sub_category },
          {
            label: 'Product Sub Category Code',
            value: details.sub_category_code,
          },
          { label: 'Product Category', value: details.parent_category_name },
          {
            label: 'Product Category Code',
            value: details.parent_category_code,
          },
          {
            label: 'Credit Score Requirement',
            value:
              details.credit_score_required === 'required'
                ? 'Required'
                : 'Not Required',
          },
          {
            label: 'Child Product',
            value: details.has_child_product === 'yes' ? 'Yes' : 'No',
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
      header: 'Product Sub Category',
      accessor: 'sub_category', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.sub_category || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Product Sub Category Code',
      accessor: 'sub_category_code', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.sub_category_code || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Product Category',
      accessor: 'parent_category_name', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.parent_category_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Product Category Code',
      accessor: 'parent_category_code', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.parent_category_code || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Credit Score Requirement',
      accessor: 'credit_score_required', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.credit_score_required === 'required'
            ? 'Required'
            : 'Not Required';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Child Product',
      accessor: 'has_child_product', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.has_child_product === 'yes' ? 'Yes' : 'No';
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
      <Breadcrumb pageName="Sub Category Listing" />
      {isFilterVisible && (
        <CustomFilter
          title="Search Filters"
          dateRange={dateRange}
          dateOption={true}
          onDateChange={setDateRange}
          allFilterOptions={allFilterOptions.length}
          filters={filterOptions}
          filterValues={filters}
          onFieldChange={handleFieldChange}
          onApply={applyFilters}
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
          {roleTitle !== 'Accountant' && (
            <Button
              name="Add Sub Category"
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
            <Notice message="Loading Sub-Category.." type="info" />
          ) : Array.isArray(productSubCategories) &&
            productSubCategories.length > 0 ? (
            <CustomTable
              columns={columns}
              data={productSubCategories}
              rowClassName={(row) =>
                `transition-all duration-1000 ${
                  row.id === highlightedId
                    ? fadeOutId === row.id
                      ? 'bg-green-50 dark:bg-green-800' // Fading out
                      : 'bg-green-100 dark:bg-green-900' // Highlight
                    : ''
                }`
              }
            />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {Array.isArray(productSubCategories) &&
          productSubCategories.length > 0 ? (
            productSubCategories.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default SubCategoryList;
