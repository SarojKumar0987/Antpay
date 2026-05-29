import React from 'react';
import moment from 'moment';

interface MobileDataCardProps {
  row: any;
  fields: {
    label: string;
    accessor: string;
    isDate?: boolean;
  }[];
  renderActions?: (row: any) => React.ReactNode;
}

const MobileDataCard: React.FC<MobileDataCardProps> = ({
  row,
  fields,
  renderActions,
}) => {
  return (
    <div className="mb-6 rounded-xl border border-gray-200 p-5 shadow-md bg-white dark:bg-boxdark dark:border-strokedark">
      {fields.map(({ label, accessor, isDate }) => {
        const value = isDate
          ? moment(row[accessor]).format('DD-MM-YYYY')
          : row[accessor] ?? 'N/A';
        return (
          <div
            key={accessor}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500 dark:text-gray-400 font-medium">
              {label}:
            </span>
            <span className="text-right break-words">{value}</span>
          </div>
        );
      })}

      {renderActions && (
        <div className="mt-4 flex justify-end items-center space-x-2">
          {renderActions(row)}
          <span className="text-blue-600 font-medium cursor-pointer">
            Update
          </span>
        </div>
      )}
    </div>
  );
};

export default MobileDataCard;
