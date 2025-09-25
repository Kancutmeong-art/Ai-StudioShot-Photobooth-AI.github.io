
import React from 'react';
import DownloadIcon from './DownloadIcon';

interface ImageResultProps {
  base64Data: string;
  index: number;
  onDownload: (base64Data: string, index: number, activityStyleName: string) => void;
  activityStyleName: string;
}

const ImageResult: React.FC<ImageResultProps> = ({ base64Data, index, onDownload, activityStyleName }) => (
    <div className="flex flex-col gap-3">
        <div className="aspect-square overflow-hidden rounded-lg shadow-lg bg-gray-800/50">
            <img
                src={`data:image/png;base64,${base64Data}`}
                alt={`AI-generated photoshoot image ${index + 1}, style: ${activityStyleName}`}
                className="w-full h-full object-cover"
                loading="lazy"
            />
        </div>
        <button
            onClick={() => onDownload(base64Data, index, activityStyleName)}
            className="flex items-center justify-center w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 active:bg-purple-800 transition-colors duration-300 font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-gray-900"
            aria-label={`Download photoshoot image ${index + 1} with style ${activityStyleName}`}
        >
            <DownloadIcon />
            <span>Download Image</span>
        </button>
    </div>
);

export default ImageResult;
