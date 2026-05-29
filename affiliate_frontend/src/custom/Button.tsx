import { ReactNode } from 'react';

interface ButtonProps {
  name: string;
  icons?: ReactNode;
  onClick?: () => void;
}

const Button = ({ name, icons, onClick }: ButtonProps) => {
  return (
    <div>
      <button
        type="button"
        className="flex text-nowrap items-center gap-1 focus:outline-none text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
        onClick={onClick}
      >
        {icons} {name}
      </button>
    </div>
  );
};

export default Button;
