import { Field, ErrorMessage, useFormikContext } from 'formik';
import { ReactNode, useState } from 'react';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';

interface TextInputProps {
  label: string;
  name: string;
  placeholder?: string;
  type?: 'text' | 'number' | 'email' | 'password' | 'textarea' | 'tel';
  disabled?: boolean;
  readOnly?: boolean;
  format?:
  | 'tel'
  | 'pan'
  | 'gst'
  | 'aadhaar'
  | 'ifsc'
  | 'alphanumeric'
  | 'decimal'
  | 'pin'
  | 'address'
  | 'url'
  | 'custom';
  icon?: ReactNode;
  onIconClick?: () => void;
}

const TextInput = ({
  label,
  name,
  placeholder,
  type = 'text',
  disabled = false,
  readOnly = false,
  format,
  icon,
  onIconClick,
}: TextInputProps) => {
  const { setFieldValue, values } = useFormikContext<any>();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const key = e.key;
    const currentValue = values[name] || '';

    // If Aadhaar is masked and user is not allowed to edit, prevent input
    if (format === 'aadhaar' && currentValue.includes('x') && readOnly) {
      if (!['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete'].includes(key)) {
        e.preventDefault();
        return;
      }
    }

    const rawValue = currentValue.replace(/\s/g, '');
    const controlKeys = [
      'Backspace',
      'ArrowLeft',
      'ArrowRight',
      'Tab',
      'Delete',
    ];

    if (controlKeys.includes(key)) return;

    const validationMap: { [key: string]: (val: string) => boolean } = {
      tel: (val) => /^[0-9]$/.test(val) && rawValue.length < 10,
      aadhaar: (val) => /^[0-9]$/.test(val) && rawValue.length < 12,
      pan: (val) => /^[A-Za-z0-9]$/.test(val) && rawValue.length < 10,
      gst: (val) => /^[A-Za-z0-9]$/.test(val) && rawValue.length < 15,
      ifsc: (val) => /^[A-Za-z0-9]$/.test(val) && rawValue.length < 11,
      alphanumeric: (val) => /^[A-Za-z0-9]$/.test(val),
      decimal: (val) => /^[0-9.]$/.test(val),
      pin: (val) => /^[0-9]$/.test(val) && rawValue.length < 6,
      address: (val) => /^[A-Za-z0-9\s.,/]$/.test(val),
      url: (val) => /^[A-Za-z0-9/:.?&=_-]$/.test(val),
      custom: (val) => /^[A-Za-z0-9@!#$%&*_?/|\\<>\-.,\s]$/.test(val),
    };

    if (format && !validationMap[format]?.(key)) e.preventDefault();
  };

  const formatAadhaar = (val: string): string => {
    if (val.includes('x') || val.includes('X')) {
      return val;
    }

    // Otherwise, format normally
    return val
      .replace(/\D/g, '')
      .slice(0, 12)
      .replace(/(\d{4})(?=\d)/g, '$1 ')
      .trim();
  };

  // Also modify the handleChange function in TextInput component:
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    let val = e.target.value;

    const formatMap: { [key: string]: (val: string) => string } = {
      tel: (val) => val.replace(/\D/g, '').slice(0, 10),
      aadhaar: (val) => {
        if (val.includes('x') || val.includes('X')) {
          return val;
        }
        return formatAadhaar(val);
      },
      pan: (val) =>
        val
          .replace(/[^A-Za-z0-9]/g, '')
          .toUpperCase()
          .slice(0, 10),
      gst: (val) =>
        val
          .replace(/[^A-Za-z0-9]/g, '')
          .toUpperCase()
          .slice(0, 15),
      ifsc: (val) =>
        val
          .replace(/[^A-Za-z0-9]/g, '')
          .toUpperCase()
          .slice(0, 11),
      alphanumeric: (val) => val.replace(/[^A-Za-z0-9]/g, ''),
      decimal: (val) => {
        val = val.replace(/[^0-9.]/g, '');
        const parts = val.split('.');
        return parts[0] + (parts[1] ? '.' + parts[1].slice(0, 2) : '');
      },
      pin: (val) => val.replace(/\D/g, '').slice(0, 6),
      address: (val) => val.replace(/[^A-Za-z0-9\s.,/]/g, ''),
      url: (val) => {
        val = val.trim().toLowerCase();
        val = val.replace(/^(https?:\/\/)+/i, '');
        val = val.replace(/[^a-z0-9/:.?&=_-]/g, '');
        return `https://${val}`;
      },
      custom: (val) => val.replace(/[^A-Za-z0-9@!#$%&*_?/|\\<>\-.,\s]/g, ''),
    };

    if (format) {
      val = formatMap[format](val);
    } else if (type === 'email') {
      val = val
        .replace(/[^A-Za-z0-9@._-]/g, '')
        .split('@')
        .slice(0, 2)
        .join('@');
    } else if (type === 'text') {
      val = val.replace(/[^A-Za-z ]/g, '');
    } else if (type === 'number') {
      val = val.replace(/\D/g, '');
    } else if (type === 'tel') {
      val = val.replace(/\D/g, '').slice(0, 10);
    }

    setFieldValue(name, val);
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <div className="mb-6">
      <label className="mb-2.5 block font-medium text-black dark:text-white">
        {label}
      </label>
      <div className="relative">
        {type === 'textarea' ? (
          <>
            <Field
              as="textarea"
              name={name}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              value={values[name] || ''}
              onChange={handleChange}
              className={`w-full rounded-lg border bg-transparent py-3 px-6 text-black outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input dark:text-white ${disabled ? 'opacity-50 cursor-not-allowed' : ''
                }`}
            />
            {/* Error message for textarea - using normal flow */}
            <ErrorMessage
              name={name}
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </>
        ) : (
          <>
            <Field
              type={isPasswordVisible ? 'text' : type}
              name={name}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              value={
                format === 'aadhaar'
                  ? values[name] || '' // Don't format if it's already masked
                  : values[name] || ''
              }
              onKeyDown={handleKeyDown}
              onChange={handleChange}
              className={`w-full rounded-lg border bg-transparent py-3 pl-6 pr-10 text-black outline-none focus:border-primary dark:border-form-strokedark dark:bg-form-input dark:text-white ${disabled ? 'opacity-50 cursor-not-allowed' : ''
                }`}
            />
            {icon && (
              <div
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 z-10"
                onClick={onIconClick}
              >
                {icon}
              </div>
            )}
            {type === 'password' && (
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                {isPasswordVisible ? (
                  <AiOutlineEyeInvisible size={20} />
                ) : (
                  <AiOutlineEye size={20} />
                )}
              </button>
            )}
            {/* Error message for input - using normal flow instead of absolute positioning */}
            <ErrorMessage
              name={name}
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default TextInput;