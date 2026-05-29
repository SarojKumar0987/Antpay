import React, { useState } from 'react';
import CustomTable from '../../custom/CustomTable';
import Notice from '../../custom/Notice';
import Badge from '../../custom/Badge';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import { FaPlusCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import CustomFilter from '../../custom/CustomFilter';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/storeRout';
import { getServiceAllocationDetails } from '../../store/slices/serviceAllocationSlice';
import { getProductCategoriesDetails } from '../../store/slices/Admin/getProductCategories';
import { getProductSubCategoriesDetails } from '../../store/slices/Admin/getProductSubCategories';
import CustomSearch from '../../custom/CustomSearch';
import CustomPagination from '../../custom/CustomPagination';
import { getIsAdmin } from '../../util/commonUtilityFunction';

const columns = [
  {
    header: 'Product',
    accessor: 'product_name',
    render: (_: any, row: any) => row?.product_name || '',
  },
  {
    header: 'Category',
    accessor: 'product_category',
    render: (_: any, row: any) => row?.product_category || '',
  },
  {
    header: 'Sub Category',
    accessor: 'sub_category',
    render: (_: any, row: any) => row?.sub_category || '',
  },
  {
    header: 'Application Format',
    accessor: 'application_format',
    render: (_: any, row: any) =>
      row?.application_format === 'form'
        ? 'Form'
        : row?.application_format === 'url'
        ? 'url'
        : '',
  },
  {
    header: 'Service Allocation',
    accessor: 'service_allocation',
    render: (_: any, row: any) => (
      <Badge status={row?.service_allocation} type="service_allocation" />
    ),
  },
];

const ServiceAllocation: React.FC = () => {
  const navigate = useNavigate();
  const handleNavigate = (id?: any) => {
    console.log('Id: ', id);
    navigate('/user-master/add-service-allocation');
  };
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    category: '',
    sub_category: '',
    application_format: '',
    service_allocation: '',
  });
  const [searchTerm, setSearchTerm] = useState<string>('');
  const serviceAllocationState: any = useSelector(
    (state: RootState) => state.ServiceAllocation,
  );
  const productCategoriesState = useSelector(
    (state: RootState) => state.productCategories,
  );
  const productSubCategoriesState = useSelector(
    (state: RootState) => state.productSubCategories,
  );

  console.log('services: ', serviceAllocationState);

  const dispatch = useDispatch();

  const data = serviceAllocationState.serviceAllocationDetails?.products || [];
  const totalPages =
    serviceAllocationState?.serviceAllocationDetails?.last_page || 1;
  const loading = serviceAllocationState.loading || false;
  const product_category =
    productCategoriesState.productCategoriesDetails || [];
  const product_sub_category =
    productSubCategoriesState.productSubCategoriesDetails || [];
  // console.log('Product Category: ', product_category);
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
  console.log('Sub Category: ', subCategoryOptions);

  // Fetch data on mount
  React.useEffect(() => {
    // dispatch(getServiceAllocationDetails({ currentPage, pageSize }));
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
  }, [dispatch]);

  React.useEffect(() => {
    dispatch(getServiceAllocationDetails({ currentPage, pageSize }));
  }, [dispatch, currentPage, pageSize]);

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
          { label: 'Product', value: details?.product_name },
          { label: 'Sub Category', value: details?.sub_category },
          { label: 'Category', value: details?.product_category },
          {
            label: 'Application Format',
            value: details?.application_format === 'form' ? 'Form' : 'Link',
          },
          { label: 'Service Allocation', value: details?.service_allocation },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">{label}:</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    );
  };

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = async () => {
    const params: any = {};
    const value = searchTerm.length >= 3 ? searchTerm : '';
    if (filters.category) params.product_category = filters.category;
    if (filters.sub_category)
      params.product_sub_category = filters.sub_category;
    if (filters.application_format)
      params.application_format = filters.application_format;
    if (filters.service_allocation)
      params.service_allocation = filters.service_allocation;
    if (dateRange?.startDate) params.start_date = dateRange.startDate;
    if (dateRange?.endDate) params.end_date = dateRange.endDate;
    dispatch(getServiceAllocationDetails({ search: value, ...params }));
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
      label: 'Application Format',
      key: 'application_format',
      options: [
        { label: 'URL', value: 'url' },
        { label: 'Form', value: 'form' },
      ],
    },
    {
      label: 'Service Allocation',
      key: 'service_allocation',
      options: [
        { label: 'Allocated', value: 'allocated' },
        { label: 'Not allocated', value: 'not allocated' },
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
      <div className="flex justify-between items-center">
        <div>
          <CustomFilter
            dateRange={dateRange}
            dateOption={false}
            allFilterOptions={allFilterOptions.length}
            onDateChange={setDateRange}
            filters={filterOptions}
            filterValues={filters}
            onFieldChange={handleFieldChange}
            onApply={applyFilters}
            onMore={handleMoreFilters}
          />
        </div>
      </div>
      <div className="flex justify-between mb-4">
        <div>
          <CustomSearch
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              if (value.length >= 3 || value.length === 0) {
                const params: any = {};
                if (filters.category)
                  params.product_category = filters.category;
                if (filters.sub_category)
                  params.product_sub_category = filters.sub_category;
                if (filters.application_format)
                  params.application_format = filters.application_format;
                if (filters.service_allocation)
                  params.service_allocation = filters.service_allocation;
                dispatch(
                  getServiceAllocationDetails({ search: value, ...params }),
                );
              }
            }}
          />
        </div>
        {getIsAdmin() && (
          <Button
            name="Allocate Services"
            icons={<FaPlusCircle />}
            onClick={() => handleNavigate()}
          />
        )}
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
      <div className="mb-4">
        {/* <CustomPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageChange={(page) => setCurrentPage(page)}
                    onPageSizeChange={(size) => {
                        setPageSize(size);
                        setCurrentPage(1); // Reset to first page when size changes
                    }}
                /> */}
      </div>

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

export default ServiceAllocation;
