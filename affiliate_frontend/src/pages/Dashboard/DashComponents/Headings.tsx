import React from 'react';

interface HeadingsProps {
  duration: 'monthly' | 'quarterly' | 'yearly' | 'weekly' | 'halfyear' | 'custom';
  setDuration: React.Dispatch<
    React.SetStateAction<'monthly' | 'quarterly' | 'yearly' | 'weekly' | 'halfyear' | 'custom'>
  >;
  isAdmin?: boolean;
}

const Headings: React.FC<HeadingsProps> = ({ duration, setDuration, isAdmin }) => {
 
  return (
    <div className=" bg-gray-100 dark:bg-[#1a222c] mb-4">
      <div className="flex flex-wrap justify-between items-center">
        <h1 className="text-2xl font-bold text-black dark:text-white">
         {isAdmin ? "Admin Dashboard" : "Partner Dashboard"}
        </h1>
        <select
          value={duration}
          onChange={(e) =>
            setDuration(e.target.value as HeadingsProps['duration'])
          }
          className="px-4 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-700 dark:text-white"
        >
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="halfyear">Half Yearly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>
    </div>
  );
};

export default Headings;
