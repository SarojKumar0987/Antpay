import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ADMIN_ROLE_TYPE, USER_TYPE } from '../../util/siteConfig';
import { SidebarDropdown } from './SidebarDropdown';
import { MdOutlineList } from 'react-icons/md';
import { FaAngleDown } from 'react-icons/fa6';
import { RxDashboard } from 'react-icons/rx';
import affiliate_logo from '../../images/affiliate_logo.png';
import { getRoleTitle } from '../../util/commonUtilityFunction';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (arg: boolean) => void;
}

const Sidebar = ({ sidebarOpen, setSidebarOpen }: SidebarProps) => {
  const { pathname } = useLocation();
  const trigger = useRef(null);
  const sidebar = useRef(null);

  const bizBuddy = localStorage.getItem('buddy_type') === '2';
  const bizBuddyExecutive = localStorage.getItem('buddy_type') === '3';
  const isAdmin = localStorage.getItem(USER_TYPE) === ADMIN_ROLE_TYPE;

  const [sidebarExpanded, setSidebarExpanded] = useState(
    localStorage.getItem('sidebar-expanded') === 'true',
  );

  const [activeDropdown, setActiveDropdown] = useState('');

  const roleTitle = getRoleTitle();

  useEffect(() => {
    // Set active dropdown based on pathname
    const matchingDropdown = dropdowns.find(
      (item: any) =>
        pathname === item.basePath || pathname.startsWith(item.basePath + '/'),
    );
    if (matchingDropdown) setActiveDropdown(matchingDropdown.basePath);
  }, [pathname]);

  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (keyCode === 27 && sidebarOpen) setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  }, [sidebarOpen]);

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', String(sidebarExpanded));
    document.body.classList.toggle('sidebar-expanded', sidebarExpanded);
  }, [sidebarExpanded]);

  const getListIcon = (title: string, open: boolean) => (
    <>
      <MdOutlineList size={18} />
      {title}
      <FaAngleDown
        size={18}
        className={`absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-300 ${
          open ? 'rotate-180' : ''
        }`}
      />
    </>
  );

  const navItem = (to: string, label: string) => (
    <li>
      <NavLink
        to={to}
        className={`group relative flex items-center gap-2.5 rounded-sm py-2 px-4 font-medium text-bodydark1 duration-300 hover:bg-graydark dark:hover:bg-meta-4 ${
          pathname === to ? 'bg-graydark dark:bg-meta-4' : ''
        }`}
      >
        <RxDashboard size={18} />
        {label}
      </NavLink>
    </li>
  );

  const dropdowns = [
    isAdmin && {
      title: 'User Master',
      basePath: '/user-master',
      items: [
        {
          label: 'Users List',
          to: '/user-master/listing',
          match: ['/user-master/add-user', '/user-master/add-user/:id'],
        },
        ...(roleTitle === 'Admin'
          ? [
              {
                label: 'Org. User List',
                to: '/user-master/org-master-listing',
                match: ['/org-master/add-user', '/org-master/add-user/:id'],
              },
            ]
          : []),
        {
          label: 'Service Allocation',
          to: '/user-master/service-allocation-list',
          match: [
            '/user-master/add-service-allocation',
            '/user-master/add-service-allocation/:id',
          ],
        },
      ],
    },

    {
      title: isAdmin ? 'Lead Master' : 'Leads',
      basePath: '/lead',
      items: [
        {
          label: 'Leads list',
          to: '/lead/listing',
          match: ['/services/lead-entry', '/services/lead-entry/:id'],
        },
        {
          label: 'Leads Transaction',
          to: '/lead/transaction-history',
          match: ['/lead-Details'],
          // to: isAdmin
          //   ? '/lead/transaction-adminhistory'
          //   : '/lead/transaction-history',
        },
      ],
    },
    isAdmin && {
      title: 'Service Master',
      basePath: '/service-master',
      items: [
        {
          label: 'Product Category',
          to: '/service-master/product-category-list',
          match: [
            '/service-master/product-category',
            '/service-master/product-category/:id',
          ],
        },
        {
          label: 'Sub Category',
          to: '/service-master/sub-category-list',
          match: [
            '/service-master/sub-category',
            '/service-master/sub-category/:id',
          ],
        },
        {
          label: 'Products',
          to: '/service-master/product-list',
          match: ['/service-master/product', '/service-master/product/:id'],
        },
      ],
    },
    isAdmin && {
      title: 'Commission Master',
      basePath: '/commission-master',
      items: [
        {
          label: 'Commission Slab',
          to: '/commission-master/commission-slab',
          match: [
            '/commission-master/commission',
            '/commission-master/commission/:id',
          ],
        },
      ],
    },
    !bizBuddyExecutive && {
      title: isAdmin ? 'Wallet Master' : 'Wallet',
      basePath: '/wallet-master',
      items: isAdmin
        ? [
            { label: 'Users Balance', to: '/wallet-master/users-balance' },
            { label: 'Users Earnings', to: '/wallet-master/user-earnings' },
            {
              label: 'User Bank Details',
              to: '/wallet-master/user-bank-details',
            },
            { label: 'Wallet Ledger', to: '/wallet-master/wallet-ledger' },
            { label: 'Payout Request', to: '/wallet-master/payout-request' },
          ]
        : [
            { label: 'Wallet Ledger', to: '/wallet-master/wallet-ledger' },
            { label: 'Earnings', to: '/wallet-master/earnings' },
            { label: 'Payout Request', to: '/wallet-master/payout-request' },
          ],
    },
    {
      title: 'Learnings',
      basePath: '/learnings',
      items: [
        ...(isAdmin
          ? [
              {
                label: 'All Learnings',
                to: '/learning/all-learning',
                match: ['/learning/add', '/learning/update'],
              },
              {
                label: 'Completed Learnings',
                to: '/learning/completed-learning',
              },
            ]
          : [
              {
                label: 'All Learnings',
                to: '/learning/all-learning',
                match: ['/learning/add', '/learning/update'],
              },
            ]),
      ],
    },
    {
      title: 'Reports',
      basePath: '/reports',
      items: [
        ...(isAdmin
          ? [
              { label: 'Users Report', to: '/reports/users-report' },
              {
                label: 'Service Allocation',
                to: '/reports/service-allocation',
              },
              { label: 'Lead Report', to: '/reports/lead-report' },
              { label: 'Commission Report', to: '/reports/commission-report' },
              { label: 'Import Txn MIS', to: '/reports/txn-mis' },
            ]
          : !bizBuddyExecutive
          ? [
              {
                label: 'Service Allocation',
                to: '/reports/service-allocation',
              },
              { label: 'Lead Report', to: '/reports/lead-report' },
              { label: 'Commission Report', to: '/reports/commission-report' },
              { label: 'Payout Report', to: '/reports/payout-report' },
            ]
          : [
              {
                label: 'Service Allocation',
                to: '/reports/service-allocation',
              },
              { label: 'Lead Report', to: '/reports/lead-report' },
            ]),
      ],
    },
    {
      title: 'Support',
      basePath: '/support',
      items: isAdmin
        ? [
            { label: 'Tickets', to: '/support/tickets', match: ['/chat'] },
            ...(roleTitle === 'Admin'
              ? [
                  {
                    label: 'Ticket Priority',
                    to: '/support/ticket-priority',
                    match: [
                      '/support/ticket-priority-create',
                      '/support/ticket-priority-update',
                    ],
                  },
                ]
              : []),
            { label: 'Contact', to: '/support/contact' },
            { label: 'Enquiry', to: '/enquiries' },
          ]
        : [
            { label: 'Tickets', to: '/support/tickets', match: ['/chat'] },
            { label: 'Contact', to: '/support/contact' },
          ],
    },
    isAdmin && {
      title: 'Notification',
      basePath: '/notification',
      items: [
        { label: 'Admin Notification', to: '/notification/admin-notification' },
        { label: 'Users Notification', to: '/notification/users-notification' },
        ...(roleTitle === 'Admin'
          ? [
              {
                label: 'Marquee',
                to: '/notification/marquee-list',
                match: [
                  '/notification/marquee-create',
                  '/notification/marquee-update',
                ],
              },
            ]
          : []),
      ],
    },
  ].filter(Boolean);

  return (
    <aside
      ref={sidebar}
      className={`absolute left-0 top-0 z-9999 flex h-screen w-72.5 flex-col overflow-y-hidden bg-black duration-300 dark:bg-boxdark ${
        sidebarOpen ? 'lg:static translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between px-6 py-5.5">
        <NavLink to="/">
          <img
            src={affiliate_logo}
            alt="Antworks Money Logo"
            className="h-18 dark:invert brightness-110"
          />
        </NavLink>
        <button ref={trigger} onClick={() => setSidebarOpen(!sidebarOpen)}>
          <svg
            className="fill-current"
            width="20"
            height="18"
            viewBox="0 0 20 18"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M19 8.175H2.98748L9.36248 1.6875C9.7 1.35 9.7 0.825 9.36248 0.4875C9.025 0.15 8.5 0.15 8.16248 0.4875L0.4 8.3625C0.0625 8.7 0.0625 9.225 0.4 9.5625L8.16248 17.4375C8.31248 17.5875 8.53748 17.7 8.76248 17.7C8.98748 17.7 9.175 17.625 9.36248 17.475C9.7 17.1375 9.7 16.6125 9.36248 16.275L3.02498 9.8625H19C19.45 9.8625 19.825 9.4875 19.825 9.0375C19.825 8.55 19.45 8.175 19 8.175Z" />
          </svg>
        </button>
      </div>

      <nav className="no-scrollbar overflow-y-auto mt-5 py-4 px-4 lg:mt-9 lg:px-6">
        <h3 className="mb-4 ml-4 text-sm font-semibold text-bodydark2">MENU</h3>
        <ul className="mb-6 flex flex-col gap-1.5">
          {navItem('/dashboard', 'Dashboard')}
          {!isAdmin && navItem('/services', 'Services')}
          {bizBuddy && navItem('/sub-user', 'Sub User')}
          {!isAdmin &&
            !bizBuddyExecutive &&
            navItem('/commission-slab', 'Commission Slab')}

          {dropdowns.map(({ title, basePath, items }: any) => (
            <SidebarDropdown
              key={title}
              title={title}
              basePath={basePath}
              sidebarExpanded={sidebarExpanded}
              setSidebarExpanded={setSidebarExpanded}
              getListIcon={getListIcon}
              items={items}
              activeDropdown={activeDropdown}
              setActiveDropdown={setActiveDropdown}
            />
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
