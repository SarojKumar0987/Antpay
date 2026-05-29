import { Tooltip } from 'react-tooltip';

interface ActionIconWithTooltipProps {
  id: number;
  action: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  icon: JSX.Element;
}

const ActionIconWithTooltip: React.FC<ActionIconWithTooltipProps> = ({
  id,
  action,
  onClick,
  icon,
}) => {
  const tooltipId = `tooltip-${action}-${id}`;
  const tooltipLabel = action.charAt(0).toUpperCase() + action.slice(1); // e.g., 'Edit', 'Delete'

  return (
    <>
      <button
        data-tooltip-id={tooltipId}
        data-tooltip-content={tooltipLabel}
        onClick={onClick}
        className="hover:text-primary"
      >
        {icon}
      </button>
      <Tooltip
        id={tooltipId}
        place="top"
        className="!text-white !bg-black !text-xs"
      />
    </>
  );
};

export default ActionIconWithTooltip;
