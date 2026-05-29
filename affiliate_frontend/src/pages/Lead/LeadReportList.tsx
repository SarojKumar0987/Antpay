import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useNavigate } from 'react-router-dom';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import Badge from '../../custom/Badge';
import moment from 'moment';
import { Tooltip } from 'react-tooltip';
import { actionIcons } from '../../custom/CustomAction';
import {
  clearLeadTransactions,
  getAllLeadTransactions,
} from '../../store/slices/leadTransactionsSlice';
import { getLeadStatusCode, getRoleTitle, maskPhoneNumber } from '../../util/commonUtilityFunction';
import CustomFilter from '../../custom/CustomFilter';
import { getProductCategoriesDetails } from '../../store/slices/Admin/getProductCategories';
import { getProductSubCategoriesDetails } from '../../store/slices/Admin/getProductSubCategories';
import { sub } from 'date-fns';
import CustomSearch from '../../custom/CustomSearch';
import Notice from '../../custom/Notice';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import Button from '../../custom/Button';
import { FaFilter } from 'react-icons/fa6';
import WithLoadingOrEmpty from '../../custom/WithLoadingOrEmpty';

const LeadReportList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = useState({
    appliedfor: '',
    eligibilityStatus: '',
    applicationStatus: '',
    leadstatus: '',
  });
  const [SearchTerm, setSearchTerm] = useState<string>('');

  const { transactions, loading } = useSelector(
    (
      state: RootState,
    ): {
      transactions: any;
      loading: boolean;
      error: string | null;
    } => state.leadTransactions,
  );

  const productSubCategoriesState = useSelector(
    (state: RootState) => state.productSubCategories,
  );

  const transactionsData = transactions?.data?.data?.data || [];
  const totalPages = transactions?.data?.data?.last_page || 1;
  // const loading = transactions?.loading || false;

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getProductSubCategoriesDetails());
    // dispatch(getAllLeadTransactions({ currentPage, pageSize }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(getAllLeadTransactions({ currentPage, pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const handleNavigate = (id?: number) => {
    navigate(`/lead-Details/${id}`);
  };

  const product_sub_category =
    productSubCategoriesState.productSubCategoriesDetails || [];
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

  const formatDate = (isoDate: string): string => {
    return moment(isoDate).format('DD-MM-YYYY');
  };

  const renderActions = (id: any) => {
    return (
      <div className="flex items-center space-x-3.5">
        {['view'].map((action) => (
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

  const renderMobileCard = (row: any, idx: number) => {
    const tooltipId = `tooltip-products-${row.id}`;
    const products = row.products?.length ? row.products.join(', ') : 'N/A';

    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {[
          { label: 'Date', value: formatDate(row.created_at) },
          { label: 'Name', value: row.lead_name },
          { label: 'Phone', value: roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(row.phone) : row.phone },
          { label: 'Applied For', value: row.category_name },
          {
            label: 'Eligibility',
            value: <Badge status={row?.eligibility_status} type="status" />,
          },
          {
            label: 'Lead Status',
            value: (
              <Badge
                status={getLeadStatusCode(row?.lead_status)}
                type="application"
              />
            ),
          },
          {
            label: 'Application Status',
            value: <Badge status={row?.application_status} type="status" />,
          },
          {
            label: 'No of Application',
            value: (
              <>
                <span
                  data-tooltip-id={tooltipId}
                  data-tooltip-content={products}
                  className="cursor-pointer underline text-blue-600"
                >
                  {row.no_of_applications}
                </span>
                <Tooltip
                  id={tooltipId}
                  place="top"
                  className="!text-white !bg-black !text-xs"
                />
              </>
            ),
          },
          { label: 'Email', value: row.email },
          { label: 'PAN No', value: row.pan_no },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">{label}:</span>
            <span>{value}</span>
          </div>
        ))}
        <div className="mt-4">{renderActions(row.id)}</div>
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
        getAllLeadTransactions({
          search: value,
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          appliedfor: payload?.appliedfor,
          eligibility_status: payload?.eligibilityStatus,
          application_status: payload?.applicationStatus,
          lead_status: payload?.leadstatus,
        }),
      );
      dispatch(getProductCategoriesDetails());
      dispatch(getProductSubCategoriesDetails());
    }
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
      getAllLeadTransactions({
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        appliedfor: payload?.appliedfor,
        eligibility_status: payload?.eligibilityStatus,
        application_status: payload?.applicationStatus,
        lead_status: payload?.leadstatus,
        search: value,
      }),
    );
  };

  const allFilterOptions = [
    {
      label: 'Applied For',
      key: 'appliedfor',
      options: subCategoryOptions,
    },
    {
      label: 'Eligibility Status',
      key: 'eligibilityStatus',
      options: [
        { label: 'Eligible', value: 'eligible' },
        { label: 'Not Eligible', value: 'not eligible' },
      ],
    },
    {
      label: 'Lead Status',
      key: 'leadstatus',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In Process', value: 'in process' },
        { label: 'Submitted', value: 'submitted' },
        { label: 'Progress', value: 'progress' },
        { label: 'Closed', value: 'closed' },
        { label: 'Rejected', value: 'rejected' },
      ],
    },
    {
      label: 'Application Status',
      key: 'applicationStatus',
      options: [
        { label: 'Applied', value: 'applied' },
        { label: 'Not Applied', value: 'not_applied' },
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

  const columns = [
    {
      header: 'Actions',
      accessor: 'id',
      render: (_: any, row: any) => renderActions(row.id),
    },
    {
      header: 'Date',
      accessor: 'created_at',
      render: (_: any, row: any) => formatDate(row.created_at),
    },
    { header: 'Name', accessor: 'lead_name' },
    { header: 'Phone', accessor: 'phone', render: (_: any, row: any) => roleTitle === 'Support Executive' || roleTitle === 'Accountant' ? maskPhoneNumber(row.phone) : row.phone },
    { header: 'Applied For', accessor: 'category_name' },
    {
      header: 'Eligibility',
      accessor: 'eligibility_status',
      render: (_: any, row: any) => (
        <Badge status={row?.eligibility_status} type="status" />
      ),
    },
    {
      header: 'Lead Status',
      accessor: 'lead_status',
      render: (_: any, row: any) => (
        <Badge
          status={getLeadStatusCode(row?.lead_status)}
          type="application"
        />
      ),
    },
    {
      header: 'Application Status',
      accessor: 'application_status',
      render: (_: any, row: any) => (
        <Badge status={row?.application_status} type="status" />
      ),
    },
    {
      header: 'No of Application',
      accessor: 'no_of_applications',
      render: (_: any, row: any) => {
        const tooltipId = `tooltip-products-${row.id}`;
        const tooltipContent = row.products?.length
          ? row.products.join(', ')
          : 'N/A';

        return (
          <>
            <span
              data-tooltip-id={tooltipId}
              data-tooltip-content={tooltipContent}
              className="cursor-pointer underline text-blue-600"
            >
              {row.no_of_applications}
            </span>
            <Tooltip
              id={tooltipId}
              place="top"
              className="!text-white !bg-black !text-xs"
            />
          </>
        );
      },
    },
    { header: 'Email', accessor: 'email' },
    { header: 'PAN No', accessor: 'pan_no' },
  ];

  return (
    <>
      <Breadcrumb pageName="Lead Transactions" />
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
            setCurrentPage(1);
          }}
        />
      </div>

      <div className="flex flex-col gap-10">
        {/* Desktop Table */}
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <WithLoadingOrEmpty loading={loading} data={transactionsData}>
            <CustomTable columns={columns} data={transactionsData} />
          </WithLoadingOrEmpty>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          <WithLoadingOrEmpty loading={loading} data={transactionsData}>
            {transactionsData.map(renderMobileCard)}
          </WithLoadingOrEmpty>
        </div>
      </div>
    </>
  );
};

export default LeadReportList;
