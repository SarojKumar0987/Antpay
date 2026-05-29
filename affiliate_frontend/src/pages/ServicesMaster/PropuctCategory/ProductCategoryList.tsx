import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import Button from '../../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../store/storeRout';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../../store/slices/Admin/getProductCategories';
import Loader from '../../../custom';
import toast from 'react-hot-toast';
import CustomTable from '../../../custom/CustomTable';
import Badge from '../../../custom/Badge';
import { deleteProductCategory } from '../../../store/slices/Admin/deleteProductCategory';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import CustomPagination from '../../../custom/CustomPagination';
import { actionIcons } from '../../../custom/CustomAction';
import 'react-tooltip/dist/react-tooltip.css';
import ActionIconWithTooltip from '../../../custom/ActionIconWithTooltip';
import Notice from '../../../custom/Notice';
import CustomExportIcon from '../../../custom/CustomExportIcon';
import exportExcel from '../../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import CustomFilter from '../../../custom/CustomFilter';
import CustomSearch from '../../../custom/CustomSearch';
import {
  exportToExcel,
  getRoleTitle,
} from '../../../util/commonUtilityFunction';
import { FaFilter } from 'react-icons/fa6';

const ProductCategoryList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    productCategory: '',
    productCategoryCode: '',
    status: '',
  });
  const [searchTerm, setsearchTerm] = useState<string>('');

  const { productCategoriesDetails, loading, error } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productCategories,
  );

  const newId = location.state?.newId || null;
  const [highlightedId, setHighlightedId] = React.useState<number | null>(
    newId,
  );
  const [fadeOutId, setFadeOutId] = React.useState<number | null>(null);

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getProductCategoriesDetails({ currentPage, pageSize }));
    return () => {
      dispatch(clearProductCategoriesDetails());
    };
  }, [dispatch, pageSize, currentPage]);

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

  type ProductCategory = {
    id: string;
    product_category: string;
  };

  // Access paginated data
  const productCategories: ProductCategory[] =
    productCategoriesDetails?.data || [];
  const totalPages = productCategoriesDetails?.last_page || 1;
  const categoryOptions = Array.from(
    new Map(
      productCategories.map((p: any) => [
        p.id,
        { label: p.product_category, value: p.product_category },
      ]),
    ).values(),
  );

  const handleNavigate = (id?: any) => {
    navigate(
      id
        ? `/service-master/product-category/${id}`
        : '/service-master/product-category',
    );
  };

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getProductCategoriesDetails()); // No pagination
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

      exportToExcel(formattedData, 'product_category');
      dispatch(getProductCategoriesDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(
        getProductCategoriesDetails(),
      ).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getProductCategoriesDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = async (id: any) => {
    dispatch(deleteProductCategory(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        // navigate('/service-master/product-category-list');
        dispatch(getProductCategoriesDetails({ currentPage, pageSize }));
      })
      .catch((error: any) => {
        console.log('error', error);
        toast.error(error || 'Something went wrong!');
      });
  };

  const allFilterOptions = [
    {
      label: 'Product Category',
      key: 'productCategory',
      options: categoryOptions,
    },
    { label: 'Product Category Code', key: 'productCategoryCode' },
    {
      label: 'Status',
      key: 'status',
      options: [
        { label: 'In Active', value: '0' },
        { label: 'Active', value: '1' },
      ],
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

  const handleSearchChange = (value: string) => {
    setsearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      const payload = {
        ...filters,
        dateRange,
      };
      const [start_date, end_date] = dateRange.split(' to ');
      dispatch(
        getProductCategoriesDetails({
          search: value,
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          product_category: payload.productCategory,
          product_category_code: payload.productCategoryCode,
          status: payload.status,
        }),
      );
    }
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
      product_category: payload.productCategory,
      product_category_code: payload.productCategoryCode,
      status: payload.status,
      search: value,
    };
    dispatch(getProductCategoriesDetails(params));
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
          { label: 'Product Category', value: details.product_category },
          {
            label: 'Product Category Code',
            value: details.product_category_code,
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
      header: 'Product Category Code',
      accessor: 'product_category_code', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.product_category_code || '';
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
      <Breadcrumb pageName="Product Category Listing" />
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
          {roleTitle !== 'Accountant' && (
            <Button
              name="Add Category"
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
            <Notice message="Loading Products" type="info" />
          ) : Array.isArray(productCategories) &&
            productCategories.length > 0 ? (
            <CustomTable
              columns={columns}
              data={productCategories}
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
          {loading ? (
            <Notice message="Loading Products" type="info" />
          ) : Array.isArray(productCategories) &&
            productCategories.length > 0 ? (
            productCategories.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default ProductCategoryList;
