import React from 'react'

interface CardProps {
  title: string | number ;
  total: string | number;
  subText?: string | number;
}

const Card:React.FC<CardProps> = ({ title, total, subText })=> {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2e3b55] px-4 py-5 shadow-sm text-center">
      <p className="text-sm text-gray-500 dark:text-gray-300 font-medium">{title}</p>
      <div className="flex items-center justify-center gap-6 mt-1"> 
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">{total}</h2>
        {subText && (
          <span className="text-sm text-gray-400 dark:text-gray-400 font-medium">{subText}</span>
        )}
      </div>
    </div>
  )
}

export default Card