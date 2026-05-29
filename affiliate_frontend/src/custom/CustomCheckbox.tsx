import React, { useState, useEffect } from 'react';

interface CustomCheckboxProps {
  label: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  label,
  name,
  checked,
  defaultChecked = false,
  onChange,
}) => {
  const [isChecked, setIsChecked] = useState<boolean>(defaultChecked);

  useEffect(() => {
    if (checked !== undefined) {
      setIsChecked(checked);
    }
  }, [checked]);

  const handleChange = () => {
    const newValue = !isChecked;
    if (checked === undefined) {
      setIsChecked(newValue);
    }
    onChange?.(newValue);
  };

  return (
    <label className="flex items-center cursor-pointer mb-2 select-none">
      <div className="relative">
        <input
          type="checkbox"
          name={name}
          checked={checked !== undefined ? checked : isChecked}
          onChange={handleChange}
          className="sr-only"
        />
        <div
          className={`mr-2 flex h-5 w-5 items-center justify-center rounded border transition-all duration-150 ${
            (checked ?? isChecked)
              ? 'border-primary bg-gray dark:bg-transparent'
              : 'border-gray-400'
          }`}
        >
          <span
            className={`opacity-0 transition-opacity duration-150 ${
              (checked ?? isChecked) ? 'opacity-100' : ''
            }`}
          >
            <svg
              width="11"
              height="8"
              viewBox="0 0 11 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10.0915 0.951972L10.0867 0.946075L10.0813 0.940568C9.90076 0.753564 9.61034 0.753146 9.42927 0.939309L4.16201 6.22962L1.58507 3.63469C1.40401 3.44841 1.11351 3.44879 0.932892 3.63584C0.755703 3.81933 0.755703 4.10875 0.932892 4.29224L0.932878 4.29225L0.934851 4.29424L3.58046 6.95832C3.73676 7.11955 3.94983 7.2 4.1473 7.2C4.36196 7.2 4.55963 7.11773 4.71406 6.9584L10.0468 1.60234C10.2436 1.4199 10.2421 1.1339 10.0915 0.951972Z"
                fill="#3056D3"
                stroke="#3056D3"
                strokeWidth="0.4"
              />
            </svg>
          </span>
        </div>
      </div>
      <span className="text-gray-700 dark:text-gray-200">{label}</span>
    </label>
  );
};

export default CustomCheckbox;