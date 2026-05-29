import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import SidebarLinkGroup from './SidebarLinkGroup';

type SidebarDropdownProps = {
  title: string;
  basePath: string;
  sidebarExpanded: boolean;
  setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  getListIcon: (title: string, open: boolean) => React.ReactNode;
  items: { label: string; to: string; match?: string[] }[]; // added "match"
  activeDropdown: string;
  setActiveDropdown: (path: string) => void;
};

export const SidebarDropdown: React.FC<SidebarDropdownProps> = ({
  title,
  basePath,
  sidebarExpanded,
  setSidebarExpanded,
  getListIcon,
  items,
  activeDropdown,
  setActiveDropdown,
}) => {
  const { pathname } = useLocation();

  const activeCondition =
    pathname === basePath || pathname.startsWith(basePath + '/');
  const open = activeDropdown === basePath;

  const handleToggle = () => {
    if (!sidebarExpanded) {
      setSidebarExpanded(true);
      setActiveDropdown(basePath);
    } else {
      setActiveDropdown(open ? '' : basePath);
    }
  };

  return (
    <SidebarLinkGroup activeCondition={activeCondition}>
      {() => (
        <>
          <button
            type="button"
            className={`group relative flex w-full items-center gap-2.5 rounded-sm py-2 px-4 font-medium text-bodydark1 duration-300 ease-in-out hover:bg-graydark dark:hover:bg-meta-4 ${
              open ? 'bg-graydark dark:bg-meta-4' : ''
            }`}
            onClick={handleToggle}
          >
            {getListIcon(title, open)}
          </button>

          <div
            className={`translate transform overflow-hidden ${
              !open ? 'hidden' : ''
            }`}
          >
            <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
              {items.map(({ label, to, match }) => {
                const isActive =
                  pathname === to ||
                  pathname.startsWith(to + '/') ||
                  (match && match.some((m) => pathname.startsWith(m)));

                return (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className={
                        'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-bodydark2 duration-300 ease-in-out hover:text-white ' +
                        (isActive ? '!text-white' : '')
                      }
                    >
                      {label}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </SidebarLinkGroup>
  );
};
