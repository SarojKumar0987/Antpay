import { Tooltip } from 'react-tooltip';

interface CustomExportIconProps {
  imgUrl: string;
  name: string;
  onClick?: () => void;
}

const CustomExportIcon = ({ imgUrl, name, onClick }: CustomExportIconProps) => {
  const tooltipId = `tooltip-${name.replace(/\s+/g, '-').toLowerCase()}`; // e.g. 'Export to Excel' -> 'tooltip-export-to-excel'

  return (
    <div>
      <img
        src={imgUrl}
        alt={name}
        onClick={onClick}
        aria-label={name}
        data-tooltip-id={tooltipId}
        data-tooltip-content={name}
        className="cursor-pointer w-6 h-6 inline-flex items-center gap-1 focus:outline-none"
      />
      <Tooltip
        id={tooltipId}
        place="top"
        className="!text-white !bg-black !text-xs"
      />
    </div>
  );
};

export default CustomExportIcon;