import React from 'react';

type Step = {
  id: number;
  label: string;
  subLabel?: string;
};

type StepperProps = {
  currentStep: number;
};

const Stepper: React.FC<StepperProps> = ({ currentStep }) => {
  const steps: Step[] = [
    { id: 1, label: 'Personal', subLabel: 'Info' },
    { id: 2, label: 'Address', subLabel: 'Info' },
    { id: 3, label: 'Upload' },
  ];

  return (
    <ol className="flex justify-center items-center w-full p-3 space-x-2 text-sm font-medium text-center text-gray-500 bg-white border border-gray-200 rounded-lg shadow-xs dark:text-gray-400 sm:text-base dark:bg-gray-800 dark:border-gray-700 sm:p-4 sm:space-x-4 rtl:space-x-reverse">
      {steps.map((step, index) => {
        const isActive = currentStep < step.id;
        const isNotCompleted = currentStep - 1 >= step.id;

        return (
          <li
            key={step.id}
            className={`flex items-center ${
              !isActive ? 'text-blue-600 dark:text-blue-500' : ''
            }`}
          >
            <span
              className={`flex items-center justify-center w-5 h-5 me-2 text-xs border rounded-full shrink-0 ${
                !isActive
                  ? !isNotCompleted
                    ? 'border-blue-600 dark:border-blue-500'
                    : 'border-green-600 dark:border-green-600'
                  : 'border-gray-500 dark:border-gray-400'
              }`}
            >
              {!isNotCompleted ? (
                <>{step.id}</>
              ) : (
                <svg
                  className="w-3.5 h-3.5 text-green-600 lg:w-4 lg:h-4 dark:text-blue-300"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 16 12"
                >
                  <path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M1 5.917 5.724 10.5 15 1.5"
                  />
                </svg>
              )}
            </span>
            {step.label}
            {step.subLabel && (
              <span className="hidden sm:inline-flex sm:ms-2">
                {step.subLabel}
              </span>
            )}
            {index < steps.length - 1 && (
              <svg
                className="w-3 h-3 ms-2 sm:ms-4 rtl:rotate-180"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 12 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m7 9 4-4-4-4M1 9l4-4-4-4"
                />
              </svg>
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default Stepper;
