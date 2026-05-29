import React from 'react';

interface DashCardProps {
  icon?: React.ReactNode;
  title: string;
  total?: string | number;
  onClick?: () => void;
  bg?: string;
  textColor?: string;
  subText?: string | number;
}

const DashCard: React.FC<DashCardProps> = ({
  icon,
  title,
  total,
  onClick,
  bg = 'bg-white',
  textColor = 'text-gray-800',
  subText,
}) => {
  return (
    <div
      onClick={onClick}
      className={`h-32 w-full rounded-lg cursor-pointer flex flex-col items-center justify-center px-3 py-4 shadow-sm ${bg} ${textColor} hover:scale-[1.02] transition`}
    >
      {icon && <div className="text-2xl mb-1">{icon}</div>}
      <div className="text-sm font-medium text-center">{title}</div>
      {total !== undefined && (
        <div className="text-lg font-bold mt-1 text-center">{total}</div>
      )}
      {subText !== undefined && (
        <div className="text-xs text-gray-500 text-center">{subText}</div>
      )}
    </div>
  );
};

export default DashCard;
