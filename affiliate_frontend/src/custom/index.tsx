import { Spin } from 'antd';

interface LoaderProps {
  pleaseWait?: boolean; //optional
}

const Loader: React.FC<LoaderProps> = ({ pleaseWait }) => {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-white">
      <Spin size="large" />
      {pleaseWait && (
        <span className="text-gray-600 animate-pulse text-lg font-medium">
          Please wait we are checking eligibility...
        </span>
      )}
    </div>
  );
};

export default Loader;