import React from 'react';

interface Column {
  header: string;
  accessor: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface CustomTableProps {
  columns: Column[];
  data: any[];
  rowClassName?: (row: any, index: number) => string;
}

const CustomTable: React.FC<CustomTableProps> = ({ columns, data, rowClassName }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full table-auto">
        <thead>
          <tr className="bg-gray-100 dark:bg-meta-4 text-left">
            {columns.map((col) => (
              <th key={col.accessor} className="px-4 py-2 text-black dark:text-white">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className={`border-b ${rowClassName ? rowClassName(row, idx) : ''}`}>
              {columns.map((col) => (
                <td key={col.accessor} className="px-4 py-2 whitespace-nowrap">
                  {col.render ? col.render(row[col.accessor], row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CustomTable;