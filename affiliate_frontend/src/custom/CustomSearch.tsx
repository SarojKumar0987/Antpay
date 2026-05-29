import React from 'react';
import { Tooltip } from 'react-tooltip';

type Props = {
  title?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

const CustomSearch: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Search...',
}) => {
  const inputStyle =
    'w-full sm:w-52 rounded border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none dark:bg-boxdark dark:border-strokedark';

  const tooltipId = 'search-tooltip';
  const showTooltip = value.length < 3;

  return (
    <div className="w-full sm:w-auto">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputStyle}
        aria-label="Search input"
        {...(showTooltip && {
          'data-tooltip-id': tooltipId,
          'data-tooltip-content': 'Min 3 characters for search',
        })}
      />

      {showTooltip && (
        <Tooltip
          id={tooltipId}
          place="top"
          className="!text-white !bg-black !text-xs"
        />
      )}
    </div>
  );
};

export default CustomSearch;
