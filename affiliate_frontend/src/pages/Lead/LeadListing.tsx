import React, { useEffect, useState } from 'react';
import { FaPlusCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { FaFilter } from 'react-icons/fa';
import Button from '../../custom/Button';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { AppDispatch, RootState } from '../../store/storeRout';
import { clearLeads, getAllLead } from '../../store/slices/getAllLead';
import { deleteLead } from '../../store/slices/deleteLead';
import CustomTable from '../../custom/CustomTable';
import {
  ADMIN_ROLE_TYPE,
  USER_ROLE_TYPE,
  USER_TYPE,
} from '../../util/siteConfig';
import UpdateStatusPopup from '../../custom/UpdateStatusModal';
import Badge from '../../custom/Badge';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import CustomPagination from '../../custom/CustomPagination';
import { actionIcons } from '../../custom/CustomAction';
import CustomExportIcon from '../../custom/CustomExportIcon';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import CustomFilter from '../../custom/CustomFilter';
import Notice from '../../custom/Notice';
import CustomSearch from '../../custom/CustomSearch';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import ApplyAnotherCat from '../EligibilityForm/ApplyAnotherCat';
import {
  exportToExcel,
  getRoleTitle,
  maskEmail,
  maskPanNumber,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';

const LeadListing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    category: '',
    sub_category: '',
    eligibilityStatus: '',
    applicationStatus: '',
    state: '',
    city: '',
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [applyAnotherCatModelOpen, setApplyAnotherCatModelOpen] =
    useState<boolean>(false);
  const [selectedApplyCatId, setSelectedApplyCatId] = useState<string | null>(
    null,
  );
  const { productCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
    } => state.productCategories,
  );

  const { productSubCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productSubCategoriesDetails: any;
    } => state.productSubCategories,
  );
  const { leads: allLeads, loading: leadsLoading } = useSelector(
    (
      state: RootState,
    ): { leads: any; loading: boolean; error: string | null } => state.lead,
  );

  const userType = localStorage.getItem(USER_TYPE);
  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getAllLead({ currentPage, pageSize }));
    return () => {
      dispatch(clearLeads());
    };
  }, [dispatch, currentPage, pageSize]);

  // Access paginated data
  const totalPages = allLeads?.last_page || 1;

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch]);

  const productCategoriesState = useSelector(
    (state: RootState) => state.productCategories,
  );
  const productSubCategoriesState = useSelector(
    (state: RootState) => state.productSubCategories,
  );

  const enhancedLeads = (allLeads.data || []).map((lead: any) => {
    const category = Array.isArray(productCategoriesDetails)
      ? productCategoriesDetails.find(
          (cat: any) => cat?.id === lead?.product_category_id,
        )
      : null;

    const subCategory = Array.isArray(productSubCategoriesDetails)
      ? productSubCategoriesDetails.find(
          (sub: any) => sub?.id === lead?.product_sub_category_id,
        )
      : null;

    return {
      ...lead,
      product_category_name: category?.product_category || 'Unknown Category',
      product_sub_category_name:
        subCategory?.sub_category || 'Unknown SubCategory',
    };
  });
  const product_category =
    productCategoriesState.productCategoriesDetails || [];
  const product_sub_category =
    productSubCategoriesState.productSubCategoriesDetails || [];
  const categoryOptions = Array.from(
    new Map(
      (product_category ?? []).map((p: any) => [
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

  const handleNavigate = (id?: string) =>
    navigate(`/services/lead-entry/${id ?? ''}`);

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getAllLead()); // No pagination
      const allData = fullResponse?.payload || [];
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

      exportToExcel(formattedData, 'Lead Data');
      dispatch(getAllLead({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(getAllLead()).unwrap(); // No pagination
      // const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getAllLead({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const handleDelete = (id: string) => {
    dispatch(deleteLead(id))
      .unwrap()
      .then((msg: any) => {
        // toast.success(msg);
        dispatch(getAllLead());
      })
      .catch((err: any) => toast.error(err || 'Something went wrong!'));
  };

  // if (leadsLoading || deleteLoading) return <Loader />;

  const renderActions = (data: any) => {
    const actions = [
      { name: 'edit', condition: true },
      { name: 'delete', condition: roleTitle === 'Admin' },
      {
        name: 'update Status',
        condition: roleTitle === 'Admin' || roleTitle === 'Support Executive',
      },
      {
        name: 'apply For Service',
        condition: userType === USER_ROLE_TYPE,
      },
      {
        name: 'more Product',
        condition: userType === USER_ROLE_TYPE,
      },
    ];

    return (
      <div className="flex items-center space-x-3.5">
        {actions
          .filter((action) => action.condition)
          // Filter based on conditions
          .map((action) => (
            <ActionIconWithTooltip
              key={action.name}
              id={data.id}
              action={action.name}
              onClick={
                action.name === 'edit'
                  ? () => handleNavigate(data.id)
                  : action.name === 'delete'
                  ? () => handleDelete(data.id)
                  : action.name === 'update Status'
                  ? () => {
                      setSelectedLead(data);
                      setIsModalOpen(true);
                    }
                  : action.name === 'more Product'
                  ? () => {
                      setSelectedApplyCatId(data.id);
                      setApplyAnotherCatModelOpen(true);
                    }
                  : () => {
                      navigate(`/services/apply/${data.id}`, {
                        state: { data },
                      });
                    }
              }
              icon={
                actionIcons[
                  action.name === 'apply For Service'
                    ? 'logo'
                    : action.name === 'update Status'
                    ? 'updateStatus'
                    : action.name === 'more Product'
                    ? 'moreProduct'
                    : action.name
                ]
              }
            />
          ))}
      </div>
    );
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
    dispatch(
      getAllLead({
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        product_category: payload?.category,
        product_sub_category: payload?.sub_category,
        eligibility_status: payload?.eligibilityStatus,
        application_status: payload?.applicationStatus,
        city: payload?.city,
        state: payload?.state,
        search: value,
      }),
    );
  };

  const renderMobileCard = (data: any, idx: number) => {
    const fields = [
      { key: 'name' },
      {
        key: 'phone',
        render: (value: any) =>
          roleTitle === 'Support Executive' || roleTitle === 'Accountant'
            ? maskPhoneNumber(value)
            : value,
      },
      { key: 'product_sub_category_name' },
      { key: 'product_category_name' },
      { key: 'user_by' },
      { key: 'eligibility_status' },
      { key: 'application_status' },
      {
        key: 'eligibility_remark',
        render: (value: any) => {
          try {
            const parsed = JSON.parse(value);
            if (typeof parsed === 'object') {
              const { prequalified, qualified, score } = parsed;
              const status = [];

              if (prequalified && qualified)
                status.push(`Prequalified:  ${score}`);

              return status.length ? status.join(', ') : '-';
            }
          } catch (e) {
            // If not JSON, just return raw string
            return value || '-';
          }
        },
      },
      { key: 'application_remark' },
      {
        key: 'email',
        render: (val: any) =>
          roleTitle === 'Support Executive' || roleTitle === 'Accountant'
            ? maskEmail(val)
            : val,
      },
      {
        key: 'pan_no',
        render: (val: any) =>
          roleTitle === 'Support Executive' || roleTitle === 'Accountant'
            ? maskPanNumber(val)
            : val,
      },
      { key: 'city' },
      { key: 'state' },
      { key: 'address' },
      { key: 'pin_code' },
      { key: 'employment_status' },
      { key: 'monthly_income' },
      {
        key: 'is_verified',
        render: (value: any) => (value ? 'Yes' : 'No'),
      },
    ];

    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:border-strokedark dark:bg-boxdark"
      >
        {fields.map(({ key, render }) => (
          <div
            key={key}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">
              {key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}:
            </span>
            <span>{render ? render(data[key]) : data[key] ?? '-'}</span>
          </div>
        ))}
        {roleTitle !== 'Accountant' && (
          <div className="flex justify-end">{renderActions(data)}</div>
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
            render: (_: any, row: any) => renderActions(row),
          },
        ]
      : []),
    { header: 'Full Name', accessor: 'name' },
    {
      header: 'Phone Number',
      accessor: 'phone',
      render: (_: any, row: any) =>
        roleTitle === 'Support Executive' || roleTitle === 'Accountant'
          ? maskPhoneNumber(row.phone)
          : row.phone || '',
    },
    { header: 'Sub Category', accessor: 'product_sub_category_name' },
    { header: 'Category', accessor: 'product_category_name' },
    { header: 'Lead By', accessor: 'user_by' },
    {
      header: 'Eligibility Status',
      accessor: 'eligibility_status',
      render: (_: any, row: any) => (
        <Badge status={Number(row?.eligibility_status)} type="eligibility" />
      ),
    },
    {
      header: 'Application Status',
      accessor: 'application_status',
      render: (_: any, row: any) => (
        <Badge status={row?.application_status} type="application" />
      ),
    },
    {
      header: 'Eligibility Remark',
      accessor: 'eligibility_remark',
      render: (val: any) => {
        try {
          const parsed = JSON.parse(val);
          if (typeof parsed === 'object') {
            const { prequalified, qualified, score } = parsed;
            const status = [];

            if (prequalified && qualified) status.push(`Qualified:  ${score}`);

            return status.length ? status.join(', ') : '-';
          }
        } catch (e) {
          return val || '-';
        }
      },
    },
    { header: 'Application Remark', accessor: 'application_remark' },
    {
      header: 'Email',
      accessor: 'email',
      render: (val: any) =>
        roleTitle === 'Support Executive' || roleTitle === 'Accountant'
          ? maskEmail(val)
          : val,
    },
    {
      header: 'PAN',
      accessor: 'pan_no',
      render: (val: any) =>
        roleTitle === 'Support Executive' || roleTitle === 'Accountant'
          ? maskPanNumber(val)
          : val,
    },
    { header: 'City', accessor: 'city' },
    { header: 'State', accessor: 'state' },
    // { header: 'Address', accessor: 'address', render: renderAddress },
    { header: 'Pin Code', accessor: 'pin_code' },
    { header: 'Employment Status', accessor: 'employment_status' },
    { header: 'Monthly Income', accessor: 'monthly_income' },
    // {
    //   header: 'Otp Verified',
    //   accessor: 'is_verified',
    //   render: (val: any) => (val ? 'Yes' : 'No'),
    // },
  ];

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
      label: 'Application Status',
      key: 'applicationStatus',
      options: [
        { label: 'New', value: '1' },
        { label: 'In Process', value: '2' },
        { label: 'Submitted', value: '3' },
        { label: 'Progress', value: '4' },
        { label: 'Closed', value: '5' },
        { label: 'Rejected', value: '6' },
      ],
    },
    {
      label: 'Eligibility Status',
      key: 'eligibilityStatus',
      options: [
        { label: 'Eligible', value: '1' },
        { label: 'Not Eligible', value: '2' },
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

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      const payload = {
        ...filters,
        dateRange,
      };
      const [start_date, end_date] = dateRange.split(' to ');
      dispatch(
        getAllLead({
          search: value,
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          product_category: payload?.category,
          product_sub_category: payload?.sub_category,
          eligibility_status: payload?.eligibilityStatus,
          application_status: payload?.applicationStatus,
          city: payload?.city,
          state: payload?.state,
        }),
      );
      dispatch(getProductCategoriesDetails());
      dispatch(getProductSubCategoriesDetails());
    }
  };

  return (
    <>
      <Breadcrumb pageName="Lead Listing" />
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

          {/* Existing Add New Button */}
          {userType === USER_ROLE_TYPE && (
            <Button
              name="Add New"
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
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark overflow-x-auto">
          {leadsLoading ? (
            <Notice type="info" message="Loading leads..." />
          ) : (
            Array.isArray(enhancedLeads) &&
            (enhancedLeads.length > 0 ? (
              <CustomTable columns={columns} data={enhancedLeads} />
            ) : (
              <Notice type="error" message="No data found" />
            ))
          )}
        </div>
        <div className="sm:hidden">
          {Array.isArray(enhancedLeads) && enhancedLeads.length > 0 ? (
            enhancedLeads.map(renderMobileCard)
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
      </div>
      {isModalOpen && selectedLead && (
        <UpdateStatusPopup
          closeModal={() => setIsModalOpen(false)}
          leadId={selectedLead.id}
          leadData={selectedLead}
          currentPage={currentPage}
          pageSize={pageSize}
        />
      )}
      {applyAnotherCatModelOpen && (
        <ApplyAnotherCat
          closeModal={() => {
            setApplyAnotherCatModelOpen(false);
            dispatch(getAllLead({ currentPage, pageSize }));
            dispatch(getProductCategoriesDetails());
            dispatch(getProductSubCategoriesDetails());
          }}
          id={selectedApplyCatId}
        />
      )}
    </>
  );
};

export default LeadListing;
