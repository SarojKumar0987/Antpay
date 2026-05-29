import { useField, useFormikContext } from 'formik';
import { useEffect, useRef } from 'react';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';

interface DatePickerInputProps {
  label: string;
  name: string;
  placeholder?: string;
  minDate?: Date | string;
  maxDate?: Date | string;
}

const DatePickerInput = ({
  label,
  name,
  placeholder = 'mm/dd/yyyy',
  minDate,
  maxDate,
}: DatePickerInputProps) => {
  const [field, meta] = useField(name);
  const { setFieldValue } = useFormikContext();
  const inputRef = useRef(null);

  useEffect(() => {
    if (!inputRef.current) return;

    const fp = flatpickr(inputRef.current as any, {
      mode: 'single',
      static: true,
      monthSelectorType: 'static',
      dateFormat: 'M j, Y',
      defaultDate: field.value || null,
      minDate: minDate || undefined,
      maxDate: maxDate || undefined,
      onChange: (selectedDates) => {
        setFieldValue(name, selectedDates[0]);
      },
      prevArrow:
        '<svg class="fill-current" width="7" height="11" viewBox="0 0 7 11"><path d="M5.4 10.8l1.4-1.4-4-4 4-4L5.4 0 0 5.4z" /></svg>',
      nextArrow:
        '<svg class="fill-current" width="7" height="11" viewBox="0 0 7 11"><path d="M1.4 10.8L0 9.4l4-4-4-4L1.4 0l5.4 5.4z" /></svg>',
    });

    return () => fp.destroy();
  }, [inputRef, minDate, maxDate]);

  return (
    <div className="mb-1 sm:mb-4">
      <label className="mb-2.5 block font-medium text-black dark:text-white">
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          name={name}
          placeholder={placeholder}
          className="form-datepicker w-full rounded border-[1.5px] border-stroke bg-transparent px-4 py-[11px] font-normal outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary text-black dark:text-white"
          data-class="flatpickr-right"
          readOnly
        />
        <div className="pointer-events-none absolute inset-0 left-auto right-5 flex items-center">
          {/* Calendar Icon */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="..." fill="#64748B" />
          </svg>
        </div>
      </div>
      {meta.touched && meta.error && (
        <div className="text-red-500 text-sm mt-1">{meta.error}</div>
      )}
    </div>
  );
};

export default DatePickerInput;
