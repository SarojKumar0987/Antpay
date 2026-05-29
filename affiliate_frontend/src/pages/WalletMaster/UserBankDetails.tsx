import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useLocation } from 'react-router-dom';
import { clearUserBankDetails, getUserBankDetails } from '../../store/slices/Admin/getUserBankDetails';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import toast from 'react-hot-toast';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomSearch from '../../custom/CustomSearch';
import CustomPagination from '../../custom/CustomPagination';
import CustomExportIcon from '../../custom/CustomExportIcon';
import exportExcel from '../../../src/Assets/ExportIcons/icons8-export-excel-48.png';
import exportPdf from '../../../src/Assets/ExportIcons/icons8-export-pdf-48.png';
import Notice from '../../custom/Notice';
import CustomTable from '../../custom/CustomTable';
import { getRoleTitle, maskEmail, maskPhoneNumber } from '../../util/commonUtilityFunction';

const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths (optional, improves readability)
  const colWidths = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
  worksheet['!cols'] = colWidths;

  // Get range of the worksheet
  const range = XLSX.utils.decode_range(worksheet['!ref'] || '');

  // Apply styles: bold headers, borders for all cells
  for (let R = range.s.r; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = worksheet[cellRef];

      if (cell) {
        cell.s = {
          font: R === 0 ? { bold: true } : {}, // Bold headers
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
          alignment: {
            vertical: 'center',
            horizontal: 'left',
            wrapText: true,
          },
        };
      }
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

  // Write with styles
  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
    cellStyles: true,
  });

  const fileData = new Blob([excelBuffer], {
    type: 'application/octet-stream',
  });

  saveAs(fileData, `${fileName}.xlsx`);
};

const UserBankDetails:React.FC = () => {
 const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [dateRange, setDateRange] = useState<any>('');
  const [showAllFilters, setShowAllFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    productCategory: '',
    productCategoryCode: '',
    status: '',
  });
  const [searchTerm, setsearchTerm] = useState<string>('')

   const { data: userBankDetails, loading } = useSelector(
    (state: RootState) => state.userBankDetails
  );

  const newId = location.state?.newId || null;
  const [highlightedId, setHighlightedId] = React.useState<number | null>(
    newId,
  );
  const [fadeOutId, setFadeOutId] = React.useState<number | null>(null);

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getUserBankDetails({page:currentPage,per_page:pageSize}));
    return () => {
      dispatch(clearUserBankDetails());
    };
  }, [dispatch, pageSize, currentPage]);

  
  //   useEffect(() => {
    //     if (highlightedId) {
//       const fadeTimer = setTimeout(() => setFadeOutId(highlightedId), 5000); // Start fade after 1s
//       const clearTimer = setTimeout(() => {
//         setHighlightedId(null);
//         setFadeOutId(null);
//       }, 3000); // Fully remove after fade duration (1s more)

//       return () => {
//         clearTimeout(fadeTimer);
//         clearTimeout(clearTimer);
//       };
//     }
//   }, [highlightedId]);

//   type ProductCategory = {
  //   id: string;
  //   product_category: string;
  // };
  
  // Access paginated data
  const UserBankData = userBankDetails?.data || [];
  const totalPages = userBankDetails?.last_page || 1;
  const bankData = Array.from(
    new Map(
      UserBankData.map((p: any) => [p.id, { label: p.bank_name, value: p.bank_name }])
    ).values()
  );

  //Export to Excel functionality
  const handleExportToExcel = async () => {
    try {
      const fullResponse = await dispatch(getUserBankDetails()); // No pagination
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

      exportToExcel(formattedData, 'user_bank_details');
      dispatch(getUserBankDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export data.');
    }
  };

  //Export to PDF functionality
  const handleExportToPdf = async () => {
    try {
      const fullResponse = await dispatch(
        getUserBankDetails(),
      ).unwrap(); // No pagination
      const allData = fullResponse?.data || [];

      // You can build PDF here from `allData` (same as Excel)
      alert('Export to PDF not implemented yet');
      dispatch(getUserBankDetails({ currentPage, pageSize }));
    } catch (err) {
      toast.error('Failed to export PDF.');
    }
  };

  const allFilterOptions = [
    { label: 'Product Category', key: 'productCategory',options:bankData},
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

//   const filterOptions = showAllFilters
//     ? allFilterOptions
//     : allFilterOptions?.slice(0, 4);

  const handleMoreFilters = () => {
    setShowAllFilters((prev) => !prev);
  };

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSearchChange = (value: string) => {
    setsearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      dispatch(getUserBankDetails({
        search: value,
        page:currentPage,
        per_page:pageSize,
      }));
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
      search: value
    };
    dispatch(getUserBankDetails(params));
  };

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md transition-all duration-1000"
      >
        {[
          { label: 'User name', value: details?.alluserdata?.full_name || 'N/A' },
          {
            label: 'Email',
            value: roleTitle === 'Admin' ? details?.alluserdata?.email || 'N/A' : maskEmail(details?.alluserdata?.email) || 'N/A',
          },
          {
            label: 'Phone',
            value: roleTitle === 'Admin' ? details?.alluserdata?.phone || 'N/A' : maskPhoneNumber(details?.alluserdata?.phone) || 'N/A',
          },
          { label: 'Bank name', value: details?.bank_name || 'N/A' },
          {
            label: 'Account Number',
            value: details?.account_number || '',
          },
          {
            label: 'IFSC',
            value: details?.ifsc || '',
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
      </div>
    );
  };

  const columns = [
    // {
    //   header: 'Actions',
    //   accessor: 'id',
    //   render: (_: any, row: any) => renderActions(row.id),
    // },
    {
      header: 'User name',
      accessor: 'full_name', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.alluserdata?.full_name || 'N/A';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Email',
      accessor: 'email', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Admin' ? details?.alluserdata?.email || 'N/A' : maskEmail(details?.alluserdata?.email) || 'N/A';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Admin' ? details?.alluserdata?.phone || 'N/A' : maskPhoneNumber(details?.alluserdata?.phone) || 'N/A';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Bank name',
      accessor: 'bank_name',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.bank_name || 'N/A';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Account Number',
      accessor: 'account_number',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.account_number || 'N/A';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'IFSC',
      accessor: 'ifsc',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.ifsc || 'N/A';
        } catch {
          return '';
        }
      },
    },
  ];

  return (
    <>
      <Breadcrumb pageName="User Bank Listing" />

      {/* <CustomFilter
        dateRange={dateRange}
        dateOption={true}
        allFilterOptions={allFilterOptions.length}
        onDateChange={setDateRange}
        filters={filterOptions}
        filterValues={filters}
        onFieldChange={handleFieldChange}
        onApply={applyFilters}
        onMore={handleMoreFilters}
      /> */}

      <div className="flex justify-between">
        <CustomSearch
          value={searchTerm}
          onChange={handleSearchChange}
        />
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
          {loading ? (<Notice message='Loading Products' type='info' />) :
            Array.isArray(userBankDetails) && userBankDetails.length > 0 ? (
              <CustomTable
                columns={columns}
                data={userBankDetails}
              />
            ) : (
              <Notice type="error" message="No data found" />
            )
          }
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden">
          {loading ? (<Notice message='Loading Products' type='info' />) :
            Array.isArray(userBankDetails) && userBankDetails.length > 0 ? (
              userBankDetails.map(renderMobileCard)
            ) : (
              <Notice type="error" message="No data found" />
            )}
        </div>
      </div>
    </>
  );
}

export default UserBankDetails