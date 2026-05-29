import React, { useState, useRef, useEffect } from 'react';
import { DateRange } from 'react-date-range';
import { format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { isEqual } from 'lodash';

type FilterField = {
  label: string;
  key: string;
  placeholder?: string;
  options?: { label: string; value: string }[];
};

type Props = {
  title?: string;
  dateRange?: string;
  dateOption?: boolean;
  allFilterOptions: number;
  filters: FilterField[];
  filterValues: Record<string, string>;
  onDateChange?: (value: string) => void;
  onFieldChange: (key: string, value: string) => void;
  onApply: () => void;
  onMore?: () => void;
};

const CustomFilter: React.FC<Props> = ({
  title,
  dateRange,
  dateOption,
  allFilterOptions,
  filters,
  filterValues,
  onDateChange,
  onFieldChange,
  onApply,
  onMore,
}) => {
  const [showCalendar, setShowCalendar] = useState(false);
  const [hasSelectedOnce, setHasSelectedOnce] = useState(false);
  const [range, setRange] = useState([
    { startDate: new Date(), endDate: new Date(), key: 'selection' },
  ]);

  const calendarRef = useRef<HTMLDivElement>(null);
  const prevFilterRef = useRef(filterValues);
  const prevDateRangeRef = useRef(dateRange);

  const inputStyle =
    'w-full sm:w-52 rounded border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none dark:bg-boxdark dark:border-strokedark';

  const handleSelect = ({ selection }: any) => {
    const { startDate, endDate } = selection;
    setRange([selection]);

    if (!hasSelectedOnce) {
      setHasSelectedOnce(true);
    } else if (
      startDate &&
      endDate &&
      startDate.getTime() !== endDate.getTime()
    ) {
      onDateChange?.(
        `${format(startDate, 'yyyy-MM-dd')} to ${format(
          endDate,
          'yyyy-MM-dd',
        )}`,
      );
      setHasSelectedOnce(false);
    }
  };

  const handleReset = () => {
    filters.forEach((f) => onFieldChange(f.key, ''));
    const today = new Date();
    setRange([{ startDate: today, endDate: today, key: 'selection' }]);
    setHasSelectedOnce(false);
    onDateChange?.('');
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(e.target as Node)
      ) {
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isEqual(prevFilterRef.current, filterValues)) {
      prevFilterRef.current = filterValues;
      onApply();
    }
  }, [filterValues]);

  useEffect(() => {
    if (prevDateRangeRef.current !== dateRange) {
      prevDateRangeRef.current = dateRange;
      onApply();
    }
  }, [dateRange]);

  return (
    <div className="mb-6">
      {title && (
        <h2 className="mb-4 text-lg font-semibold text-black dark:text-white">
          {title}
        </h2>
      )}

      <div className="flex flex-col flex-wrap gap-4 sm:flex-row sm:items-end">
        {dateOption && (
          <div className="relative w-full sm:w-52" ref={calendarRef}>
            <input
              readOnly
              value={dateRange}
              onClick={() => setShowCalendar(!showCalendar)}
              placeholder="Select Date Range"
              className={`${inputStyle} cursor-pointer`}
            />
            {showCalendar && (
              <div className="absolute z-10 mt-2">
                <DateRange
                  ranges={range}
                  onChange={handleSelect}
                  moveRangeOnFirstSelection={false}
                  rangeColors={['#3b82f6']}
                />
              </div>
            )}
          </div>
        )}

        {filters.map(({ key, label, placeholder, options }) =>
          options?.length ? (
            <select
              key={key}
              value={filterValues[key] || ''}
              onChange={(e) => onFieldChange(key, e.target.value)}
              className={inputStyle}
            >
              <option value="">{`Select ${label}`}</option>
              {options.map(({ label, value }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          ) : (
            <input
              key={key}
              type="text"
              value={filterValues[key] || ''}
              onChange={(e) => onFieldChange(key, e.target.value)}
              placeholder={placeholder || label}
              className={inputStyle}
            />
          ),
        )}

        <div className="flex gap-2 sm:ml-2">
          <button
            onClick={handleReset}
            className="rounded bg-danger px-4 py-2 text-sm text-white hover:bg-opacity-90"
          >
            Reset Filter
          </button>
          {allFilterOptions > 4 && (
            <button
              onClick={onMore}
              className="rounded bg-primary px-4 py-2 text-sm text-white hover:bg-opacity-90"
            >
              {filters.length > 3 ? 'Less Options' : 'More Options'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomFilter;
