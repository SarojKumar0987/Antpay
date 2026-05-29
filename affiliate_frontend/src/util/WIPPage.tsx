import React from 'react';
import wipImg from '../../src/images/workinprogress.png';

const WIPPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-10 bg-gray-100 dark:bg-gray-900 text-center">
      <div className="w-full max-w-xs sm:max-w-sm">
        <img
          src={wipImg}
          alt="Work In Progress"
          className="w-full h-auto mb-6 rounded-xl shadow-lg"
        />
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white mb-3">
        🚧 Work In Progress
      </h1>
      <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base max-w-xl">
        This page is currently under development. We’re working hard to finish
        it soon!
      </p>
    </div>
  );
};

export default WIPPage;
