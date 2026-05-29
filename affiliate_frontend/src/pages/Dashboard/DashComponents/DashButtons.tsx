import React from 'react';
import { FaPlus, FaSearch } from 'react-icons/fa';
import { GoDownload } from 'react-icons/go';
import { IoDocumentText, IoList } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import toast from 'react-hot-toast';

interface LatestLeadDataProps {
  leads: any;
  isAdmin?: boolean;
}

const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const colWidths = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
  worksheet['!cols'] = colWidths;

  const range = XLSX.utils.decode_range(worksheet['!ref'] || '');

  for (let R = range.s.r; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = worksheet[cellRef];

      if (cell) {
        cell.s = {
          font: R === 0 ? { bold: true } : {},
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

const DashButtons: React.FC<LatestLeadDataProps> = ({ leads, isAdmin }) => {
  const navigate = useNavigate();

  const handleExportToExcel = async () => {
    try {
      const allData = leads || [];

      const formattedData = allData.map((lead: any, index: number) => {
        const flattenedLead: Record<string, any> = {
          'Serial No': index + 1,
          ID: lead.id,
          Name: lead.name || '-',
          Phone: lead.phone || '-',
          Email: lead.email || '-',
          'PAN No': lead.pan_no || '-',
          'Employment Status': lead.employment_status || '-',
          'Monthly Income': lead.monthly_income || '-',
          'Company Name': lead.company_name || '-',
          'Product Category': lead.product_category?.product_category || '-',
          'Product Sub Category':
            lead.product_sub_category?.sub_category || '-',
          'Eligibility Status':
            lead.eligibility_status === 1 ? 'Eligible' : 'Not Eligible',
          'Eligibility Remark': lead.eligibility_remark || '-',
          'Application Status': lead.application_status || '-',
          'Application Remark': lead.application_remark || '-',
          Verified: lead.is_verified ? 'Yes' : 'No',
          Address: lead.address || '-',
          State: lead.state || '-',
          City: lead.city || '-',
          'Pin Code': lead.pin_code || '-',
          'Created At': lead.created_at
            ? new Date(lead.created_at).toLocaleString('en-IN')
            : '-',
          'Updated At': lead.updated_at
            ? new Date(lead.updated_at).toLocaleString('en-IN')
            : '-',
          'User By': lead.user_by || '-',
        };

        if (lead.lead_fields && typeof lead.lead_fields === 'object') {
          Object.entries(lead.lead_fields).forEach(([key, value]) => {
            flattenedLead[`Field - ${key}`] = value;
          });
        }

        return flattenedLead;
      });

      exportToExcel(formattedData, 'All Lead Data');
    } catch (err) {
      toast.error('Failed to export lead data.');
    }
  };

  const getBuddyType = () => {
    try {
      const userDetails: any = localStorage.getItem('userDetails');
      const parsed = JSON.parse(userDetails);
      return parsed?.buddy_type;
    } catch {
      return null;
    }
  };

  const buddyType = getBuddyType();

  const buttons = [
    {
      title: isAdmin ? 'All Leads' : 'Add New Lead',
      icon: isAdmin ? (
        <IoList className="text-2xl text-white" />
      ) : (
        <FaPlus className="text-2xl text-white" />
      ),
      bg: 'bg-green-500',
      textColor: 'text-white',
      onClick: () =>
        isAdmin ? navigate('/lead/listing') : navigate('/services'),
    },
    {
      title: 'Download Leads Report',
      icon: <GoDownload className="text-2xl text-white" />,
      bg: 'bg-blue-500',
      textColor: 'text-white',
      onClick: () => handleExportToExcel(),
    },
    {
      title: 'View Commission Report',
      icon: <IoDocumentText className="text-2xl text-yellow-600" />,
      bg: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      onClick: () => navigate('/reports/commission-report'),
    },
    {
      title: 'Search Leads',
      icon: <FaSearch className="text-2xl text-blue-600" />,
      bg: 'bg-white border border-gray-200',
      textColor: 'text-gray-800',
      onClick: () => navigate('/lead/listing'),
    },
  ];

  // Filter buttons before rendering
  const visibleButtons = buttons.filter((btn) => {
    if (btn.title === 'View Commission Report' && buddyType == 3) {
      return false;
    }
    return true;
  });

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 mb-6">
      {visibleButtons.map((btn, idx) => (
        <button
          key={idx}
          onClick={btn.onClick}
          className={`rounded-lg flex flex-col items-center justify-center px-4 py-6 shadow-sm ${btn.bg} ${btn.textColor}`}
        >
          {btn.icon}
          <span className="mt-2 text-sm font-medium text-center">
            {btn.title}
          </span>
        </button>
      ))}
    </div>
  );
};

export default DashButtons;
