import React, { useEffect } from 'react';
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
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../../store/slices/Admin/getProductSubCategories';
import {
  clearProductDetails,
  getProductDetails,
} from '../../../store/slices/Admin/getAllProductDetails';
import Loader from '../../../custom';
import toast from 'react-hot-toast';
import CustomTable from '../../../custom/CustomTable';
import Badge from '../../../custom/Badge';
import { deleteProduct } from '../../../store/slices/Admin/deleteProduct';
import Swal from 'sweetalert2';
import CustomPagination from '../../../custom/CustomPagination';
import { actionIcons } from '../../../custom/CustomAction';
import 'react-tooltip/dist/react-tooltip.css';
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

const ProductList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = React.useState<any>('');
  const [showAllFilters, setShowAllFilters] = React.useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = React.useState(false);
  const [filters, setFilters] = React.useState({
    application_format: '',
    status: '',
  });

  const { productDetails, loading, error } = useSelector(
    (
      state: RootState,
    ): {
      productDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productDetails,
  );

  const productCategoriesState = useSelector(
    (state: RootState) => state.productCategories,
  );
  const productSubCategoriesState = useSelector(
    (state: RootState) => state.productSubCategories,
  );

  const product_category =
    productCategoriesState.productCategoriesDetails || [];
  const product_sub_category =
    productSubCategoriesState.productSubCategoriesDetails || [];

  const categoryOptions = Array.from(
    new Map(
      product_category.map((p: any) => [
        p.id,
        { label: p.product_category, value: p.product_category },
      ]),
    ).values(),
  );
  const subCategoryOptions = Array.from(
    new Map(
      (Array.isArray(product_sub_category) ? product_sub_category : []).map(
        (p: any) => [
          p.id,
          { label: p.sub_category, value: p.product_sub_category },
        ],
      ),
    ).values(),
  );

  const newId = location.state?.newId || null;
  const [highlightedId, setHighlightedId] = React.useState<number | null>(
    newId,
  );
  const [fadeOutId, setFadeOutId] = React.useState<number | null>(null);
  const [SearchTerm, setSearchTerm] = React.useState<string>('');

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getProductDetails({ currentPage, pageSize }));
    return () => {
      dispatch(clearProductDetails());
    };
  }, [dispatch, currentPage, pageSize]);
  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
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
  const allProducts = productDetails?.data || [];
  const totalPages = productDetails?.last_page || 1;

  const exportColumns = [
    { header: 'Product Name', accessor: 'product_name' },
    { header: 'Category Code', accessor: 'category_code' },
    { header: 'Application Format', accessor: 'application_format' },
    { header: 'Product Logo', accessor: 'product_logo' },
    { header: 'Status', accessor: 'status' },
    { header: 'Created At', accessor: 'created_at' },
    { header: 'Updated At', accessor: 'updated_at' },
    { header: 'Product Category', accessor: 'category.product_category' },
    {
      header: 'Product Category Code',
      accessor: 'category.product_category_code',
    },
    { header: 'Sub Category', accessor: 'sub_category.sub_category' },
    { header: 'Sub Category Code', accessor: 'sub_category.sub_category_code' },
    { header: 'Custom URL', accessor: 'custom_fields.url' },
    { header: 'Custom Username', accessor: 'custom_fields.username' },
    { header: 'Custom Password', accessor: 'custom_fields.password' },
  ];

  const handleNavigate = (id?: any) => {
    navigate(id ? `/service-master/product/${id}` : '/service-master/product');
  };

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getProductDetails()); // No pagination
      const allData = fullResponse.payload || [];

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

      exportToExcel(formattedData, 'all_products');
      dispatch(getProductDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(getProductDetails()).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getProductDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = async (id?: any) => {
    dispatch(deleteProduct(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        dispatch(getProductDetails({ currentPage, pageSize }));
        // navigate('/service-master/product-list');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const applyFilters = () => {
    const payload = {
      ...filters,
      dateRange,
    };
    const [start_date, end_date] = dateRange.split(' to ');
    const value = SearchTerm.length >= 3 ? SearchTerm : '';
    dispatch(
      getProductDetails({
        search: value,
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        application_format: payload?.application_format,
        status: payload?.status,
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
        getProductDetails({
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          application_format: payload?.application_format,
          status: payload?.status,
          search: value,
        }),
      );
    }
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
          { label: 'Product', value: details?.product_name },
          { label: 'Sub Category', value: details?.sub_category?.sub_category },
          { label: 'Category', value: details?.category?.product_category },
          { label: 'Category Code', value: details?.category_code },
          {
            label: 'Application Format',
            value: details?.application_format === 'form' ? 'Form' : 'Link',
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

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };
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
      label: 'application_format',
      key: 'application_format',
      options: [
        { label: 'Form', value: 'form' },
        { label: 'url', value: 'url' },
      ],
    },
    {
      label: 'status',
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
      header: 'Product',
      accessor: 'product_name', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.product_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Sub Category',
      accessor: 'sub_category', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.sub_category?.sub_category || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Category',
      accessor: 'product_category', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.category?.product_category || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Category Code',
      accessor: 'category_code', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.category_code || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Application Format',
      accessor: 'application_format', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details.application_format === 'form' ? 'Form' : 'Link';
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
      <Breadcrumb pageName="Product Listing" />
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
              name="Add Product"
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
          ) : Array.isArray(allProducts) && allProducts.length > 0 ? (
            <CustomTable
              columns={columns}
              data={allProducts}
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
          ) : Array.isArray(allProducts) && allProducts.length > 0 ? (
            allProducts.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
    </>
  );
};

export default ProductList;
