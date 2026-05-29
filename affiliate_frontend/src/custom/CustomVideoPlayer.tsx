// components/FileViewer.tsx
import React from 'react';
import { IMG_URL } from '../util/siteConfig';

interface FileViewerProps {
  filePath: string;
  onClose: () => void;
}

const FileViewer: React.FC<FileViewerProps> = ({ filePath, onClose }) => {
  const fileUrl = `${IMG_URL}/${filePath}`;
  const fileExtension: any = filePath.split('.').pop()?.toLowerCase();

  const isPDF = fileExtension === 'pdf';
  const isVideo = ['mp4', 'webm', 'ogg'].includes(fileExtension);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50">
      <div className="bg-white rounded-lg shadow-lg w-[90%] md:w-[600px] max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-black hover:text-red-600 text-2xl font-bold z-10"
        >
          ×
        </button>
        <h3 className="text-lg pt-3 pl-3 font-semibold mb-4">File Preview</h3>

        {isPDF ? (
          <iframe
            src={`https://docs.google.com/gview?url=${fileUrl}&embedded=true`}
            className="w-full rounded"
            style={{ height: '400px' }}
            title="PDF Viewer"
          />
        ) : isVideo ? (
          <video
            controls
            className="w-full rounded"
            preload="metadata"
            style={{ maxHeight: '400px' }}
            autoPlay
          >
            <source src={fileUrl} type={`video/${fileExtension}`} />
            Your browser does not support the video tag.
          </video>
        ) : (
          <p className="text-red-500 font-medium">
            Unsupported file type: {fileExtension}
          </p>
        )}
      </div>
    </div>
  );
};

export default FileViewer;
