import html2pdf from 'html2pdf.js';
import toast from 'react-hot-toast';
import { ADMIN_ROLE_TYPE, USER_TYPE } from './siteConfig';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export const exportTableToPdf = async (
  data: any[],
  fields: { key: string; label: string }[],
  fileName: string,
  orientation: 'portrait' | 'landscape' = 'landscape',
) => {
  if (!data.length) return;

  // Build the table HTML (just the <table> part)
  const tableHtml = `
    <table>
      <thead>
        <tr>
          ${fields.map((f) => `<th>${f.label}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (row) => `
            <tr>
              ${fields
                .map(
                  (f) =>
                    `<td>${row[f.key] !== '-' ? row[f.key] ?? '' : '-'}</td>`,
                )
                .join('')}
            </tr>
          `,
          )
          .join('')}
      </tbody>
    </table>
  `;

  // Create the iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc) {
    toast.error('Failed to create iframe document.');
    return;
  }

  // Insert base HTML manually
  iframeDoc.documentElement.innerHTML = `
    <html>
      <head></head>
      <body></body>
    </html>
  `;

  // Inject CSS via <style>
  const style = iframeDoc.createElement('style');
  style.textContent = `
    body {
      font-family: Arial, sans-serif;
      font-size: 8px;
      margin: 0;
      padding: 0;
    }
    table {
      width: auto;
      border-collapse: collapse;
      table-layout: fixed;
      word-wrap: break-word;
    }
    th, td {
      border: 1px solid #000;
      padding: 4px;
      text-align: left;
      word-break: break-word;
    }
    th {
      background-color: #f2f2f2;
    }
  `;
  iframeDoc.head.appendChild(style);

  // Set table content
  iframeDoc.body.innerHTML = tableHtml;

  // Wait a moment for rendering
  await new Promise((resolve) => setTimeout(resolve, 400));

  // Generate PDF
  const opt = {
    margin: 0.3,
    filename: fileName,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2.2,
      useCORS: true,
    },
    jsPDF: {
      unit: 'in',
      format: 'a4',
      orientation,
    },
  };

  await html2pdf().set(opt).from(iframeDoc.body).save();

  document.body.removeChild(iframe);
};

export const formatDateDDMMYYYY = (inputDate: string | Date): string => {
  const date = new Date(inputDate);

  if (isNaN(date.getTime())) return ''; // Invalid date fallback

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // months are 0-based
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

export const getIsAdmin = () => {
  return localStorage.getItem(USER_TYPE) === ADMIN_ROLE_TYPE;
};

export const getLeadStatusCode = (status: string): number => {
  switch (status) {
    case 'New':
      return 1;
    case 'In Process':
      return 2;
    case 'Submitted':
      return 3;
    case 'Progress':
      return 4;
    case 'Closed':
      return 5;
    case 'Rejected':
      return 6;
    default:
      return 0;
  }
};

export const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths (optional)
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

export const otpInputChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  index: number,
  inputRefs: React.RefObject<HTMLInputElement>[],
  setUpdatedOtp: React.Dispatch<React.SetStateAction<string>>
) => {
  const value = e.target.value.replace(/[^0-9]/g, ''); // Allow only digits

  // Set cleaned value
  e.target.value = value;

  // Move to next input
  if (value && index < inputRefs.length - 1) {
    inputRefs[index + 1].current?.focus();
  }

  // Update the full OTP
  const otpValue = inputRefs.map((ref) => ref.current?.value || '').join('');
  setUpdatedOtp(otpValue);
};

export const otpKeyDownHandler = (
  e: React.KeyboardEvent<HTMLInputElement>,
  index: number,
  inputRefs: React.RefObject<HTMLInputElement>[]
) => {
  const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'];
  if (!/[0-9]/.test(e.key) && !allowedKeys.includes(e.key)) {
    e.preventDefault();
  }

  // Move focus to previous input on backspace if empty
  if (e.key === 'Backspace' && index > 0 && !e.currentTarget.value) {
    inputRefs[index - 1].current?.focus();
  }
};

export const maskPhoneNumber = (
  phone: string | number,
  maskChar: string = 'x'
): string => {
  if (!phone) return 'Invalid Number';

  const str = phone.toString().replace(/\D/g, ''); // remove non-digit characters

  if (str.length < 10) return 'Invalid Number';

  const maskedPart = maskChar.repeat(str.length - 4);
  const visiblePart = str.slice(-4);

  return maskedPart + visiblePart;
};

// masked pan number
export const maskPanNumber = (
  pan: string,
  maskChar: string = 'x'
): string => {
  if (!pan) return 'Invalid PAN';

  const str = pan.toString().toUpperCase();

  // PAN should be exactly 10 characters (5 letters, 4 digits, 1 letter)
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(str)) {
    return 'Invalid PAN';
  }

  // First and last visible
  const firstTwo = str.slice(0, 2);
  const lastTwo = str.slice(-2);

  // Middle masked
  const maskedPart = maskChar.repeat(str.length - 4);

  return firstTwo + maskedPart + lastTwo;
};

// masked email
export const maskEmail = (
  email: string,
  maskChar: string = 'x'
): string => {
  if (!email || !email.includes('@')) return 'Invalid Email';

  const [localPart, domain] = email.split('@');

  if (localPart.length <= 2) {
    // If local part is 2 or less, mask nothing before @
    return localPart + '@' + domain;
  }

  const firstTwo = localPart.slice(0, 2);
  const maskedPart = maskChar.repeat(localPart.length - 2);

  return firstTwo + maskedPart + '@' + domain;
};

//masked aadhaar
export const maskAadhaar = (aadhaar: string): string => {
  if (!aadhaar) return '';

  // Remove all non-digits
  const digits = aadhaar.replace(/\D/g, '');

  // Must be 12 digits
  if (digits.length !== 12) {
    return aadhaar; // return as-is if not valid Aadhaar
  }

  // Mask first 8 digits, keep last 4 visible
  return `xxxx xxxx ${digits.slice(-4)}`;
};

// Format duration in HH:MM:SS of uloaded video
export const formatDuration = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
};

// user role type global function

export function getRoleTitle(): string {
  try {
    const details = JSON.parse(localStorage.getItem('userDetails') || '{}');

    // If buddy_type exists, it's a User
    if (details?.buddy_type !== undefined) {
      switch (details.buddy_type) {
        case '1':
          return 'Buddy';
        case '2':
          return 'BizBuddy';
        case '3':
          return 'BizBuddy Executive';
        default:
          return 'Unknown User Role';
      }
    }

    // If role exists, it's an Admin
    if (details?.role !== undefined) {
      switch (details.role) {
        case '1':
          return 'Admin';
        case '2':
          return 'Support Executive';
        case '3':
          return 'Accountant';
        default:
          return 'Unknown Admin Role';
      }
    }

    return 'Unknown Role';
  } catch {
    return 'Unknown Role';
  }
}



