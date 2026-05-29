import { Calendar } from 'antd';
import { Navigate } from 'react-router-dom';
import DefaultLayout from './layout/DefaultLayout';
import ProtectedRoute from './pages/Authentication/ProtectedRoute';
import SignIn from './pages/Authentication/SignIn';
import SignUp from './pages/Authentication/SignUp';
import FormElements from './pages/Form/FormElements';
import FormLayout from './pages/Form/FormLayout';
import Tables from './pages/Tables';
import Settings from './pages/Settings';
import Chart from './pages/Chart';
import Alerts from './pages/UiElements/Alerts';
import Buttons from './pages/UiElements/Buttons';
import TransactionHistory from './pages/Transactions/TransactionHistory';
import EarningHistory from './pages/Transactions/EarningHistory';
import Services from './pages/Services/Services';
import ServicesEligibilityForm from './pages/EligibilityForm/ServicesEligibilityForm';
import ProductCategoryList from './pages/ServicesMaster/PropuctCategory/ProductCategoryList';
import AddProductCategory from './pages/ServicesMaster/PropuctCategory/AddProductCategory';
import CommissionChart from './pages/Commission/CommissionChart';
import EarningSummary from './pages/Commission/EarningSummary';
import SubCategoryList from './pages/ServicesMaster/SubCategory/SubCategoryList';
import AddSubCategory from './pages/ServicesMaster/SubCategory/AddSubCategory';
import ProductList from './pages/ServicesMaster/Products.tsx/ProductList';
import AddProduct from './pages/ServicesMaster/Products.tsx/AddProduct';
import EligibilityStatus from './pages/EligibilityForm/EligibilityStatus';
import ApplyPortal from './pages/EligibilityForm/ApplyPortal';
import AdminRoute from './pages/Authentication/AdminRoute';
import LeadListing from './pages/Lead/LeadListing';
import AccountSettings from './pages/AccountSettings/AccountSettings';
import UserMasterList from './pages/UserMaster/UserMasterList';
import UserMasterAddUpdate from './pages/UserMaster/UserMasterAddUpdate';
import ServiceAllocationListing from './pages/UserMaster/ServiceAllocationList';
import UserAllocationForm from './pages/UserMaster/UserAllocationForm';
import UserBalance from './pages/WalletMaster/UserBalance';
import OrgUserList from './pages/UserMaster/OrgUserList/OrgUserList';
import OrgUserAddUpdate from './pages/UserMaster/OrgUserList/OrgUserAddUpdate';
import CommissionList from './pages/CommissionMaster/CommissionList';
import CommissionAddUpdate from './pages/CommissionMaster/CommissionAddUpdate';
import WalletLedger from './pages/WalletMaster/WalletLedger';
import ContactUs from './pages/Contact/ContactUs';
import AdminTransactionHistory from './pages/Transactions/AdminTransactionHistory';
import AntpayAffiliatePage from './components/AffiliateLanding/AntpayAffiliatePage';
import AntPaySection from './components/AffiliateLanding/AntPaySection';
import SubUserList from './pages/SubUser/SubUserList';
import SubUserAddUpdate from './pages/SubUser/SubUserAddUpdate';
import SupportTicketForm from './pages/Ticket/SupportTicketForm';
import SupportTicketList from './pages/Ticket/SupportTicketList';
import ChatBox from './components/Chat/ChatBox';
import WIPPage from './util/WIPPage';
import UsersReports from './pages/AllReports/UsersReports';
import PayoutRequest from './pages/WalletMaster/PayoutRequest';
import Earnings from './pages/Earnings/Earnings';
import CommissionReport from './pages/CommissionReport/CommissionReport';
import ServiceAllocation from './pages/AllReports/ServiceAllocation';
import LeadReportList from './pages/Lead/LeadReportList';
import LeadDetails from './pages/Lead/LeadDetails';
import Notification from './pages/Notification/Notification';
import Dashboard from './pages/Dashboard/Dashboard';
import UserBankDetails from './pages/WalletMaster/UserBankDetails';
import UserEarnings from './pages/WalletMaster/UserEarnings';
import Import from './pages/AllReports/Import';
import ImportMIS from './pages/AllReports/ImportMIS';
import AdminServiceAllocation from './pages/AllReports/AdminServiceAllocation';
import SingleMIS from './pages/AllReports/SingleMIS';
import TermAndCondition from './pages/LandingPage/TermAndCondition';
import Enquiry from './pages/Enquiry/Enquiry';
import AllLearnings from './pages/Learnings/AllLearnings';
import AddLearning from './pages/Learnings/AddLearning';
import PrivacyPolicy from './pages/LandingPage/PrivacyPolicy';
import LearningStatus from './pages/Learnings/LearningStatus';
import PhoneRequest from './pages/AllReports/PhoneRequest';
import PpiTermAndCondition from './pages/LandingPage/PpiTermAndCondition';
import RefundPolicy from './pages/LandingPage/RefundPolicy';
import AffiliateTermAndCondition from './pages/LandingPage/AffiliateTermAndCondition';
import AffiliatePrivacyPolicy from './pages/LandingPage/AffiliatePrivacyPolicy';
import MarqueeLIst from './pages/Notification/Marquee/MarqueeLIst';
import CreateMarquee from './pages/Notification/Marquee/CreateMarquee';
import TicketPriority from './pages/Ticket/TicketPriorityAdmin/TicketPriorityList';
import AddTicketPriority from './pages/Ticket/TicketPriorityAdmin/AddTicketPriority';

const getIsAdmin = () => {
  return localStorage.getItem('user_type') === '2';
};

const adminRoutes = [
  { path: '/service-master/tables', element: <Tables /> },
  {
    path: '/service-master/product-category-list',
    element: <ProductCategoryList />,
  },
  { path: '/service-master/product-category', element: <AddProductCategory /> },
  {
    path: '/service-master/product-category/:id',
    element: <AddProductCategory />,
  },
  { path: '/service-master/sub-category-list', element: <SubCategoryList /> },
  { path: '/service-master/sub-category', element: <AddSubCategory /> },
  { path: '/service-master/sub-category/:id', element: <AddSubCategory /> },
  { path: '/service-master/product-list', element: <ProductList /> },
  { path: '/service-master/product', element: <AddProduct /> },
  { path: '/service-master/product/:id', element: <AddProduct /> },
  { path: '/user-master/listing', element: <UserMasterList /> },
  {
    path: '/user-master/service-allocation-list',
    element: <ServiceAllocationListing />,
  },
  {
    path: '/user-master/add-service-allocation/:id',
    element: <UserAllocationForm />,
  },
  {
    path: '/user-master/add-service-allocation',
    element: <UserAllocationForm />,
  },
  { path: '/user-master/add-user', element: <UserMasterAddUpdate /> },
  { path: '/user-master/add-user/:id', element: <UserMasterAddUpdate /> },
  { path: '/user-master/org-master-listing', element: <OrgUserList /> },
  { path: '/org-master/add-user', element: <OrgUserAddUpdate /> },
  { path: '/org-master/add-user/:id', element: <OrgUserAddUpdate /> },
  {
    path: '/commission-master/commission-slab',
    element: <CommissionList />,
  },
  { path: '/commission-master/commission', element: <CommissionAddUpdate /> },
  {
    path: '/commission-master/commission/:id',
    element: <CommissionAddUpdate />,
  },
  {
    path: '/lead/transaction-adminhistory',
    element: <AdminTransactionHistory />,
  },
  { path: '/wallet-master/Users-Balance', element: <UserBalance /> },
  { path: '/wallet-master/user-bank-details', element: <UserBankDetails /> },
  { path: '/notification/admin-notification', element: <Notification /> },
  { path: '/notification/users-notification', element: <Notification /> },
  { path: '/notification/marquee-list', element: <MarqueeLIst /> },
  { path: '/notification/marquee-create', element: <CreateMarquee /> },
  { path: '/notification/marquee-update/:id', element: <CreateMarquee /> },
];

const routes = [
  { path: '/affiliate-index', element: <AntpayAffiliatePage /> },
  { path: '/affiliate-index/terms-and-conditions', element: <AffiliateTermAndCondition /> },
  { path: '/affiliate-index/privacy-policy', element: <AffiliatePrivacyPolicy /> },
  { path: '/terms-and-condition', element: <TermAndCondition /> },
  { path: '/ppi-term-and-condition', element: <PpiTermAndCondition /> },
  { path: '/refund-policy', element: <RefundPolicy /> },
  { path: '/privacy-policy', element: <PrivacyPolicy /> },
  { path: '/', element: <AntPaySection /> },
  { path: '/admin/signin', element: <SignIn /> },
  { path: '/user/signin', element: <SignIn /> },
  { path: '/user/signup', element: <SignUp /> },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DefaultLayout />
      </ProtectedRoute>
    ),
    children: [
      // { index: true, element: <Dashboard /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: '/calendar', element: <Calendar /> },
      { path: '/forms/form-elements', element: <FormElements /> },
      { path: '/transection/form-elements', element: <FormElements /> },
      { path: '/forms/form-layout', element: <FormLayout /> },
      { path: '/transection/form-layout', element: <FormLayout /> },
      { path: '/profile', element: <Settings /> },
      { path: '/chart', element: <Chart /> },
      { path: '/ui/alerts', element: <Alerts /> },
      { path: '/ui/buttons', element: <Buttons /> },
      { path: '/services', element: <Services /> },
      {
        path: '/services/lead-entry',
        element: <ServicesEligibilityForm />,
      },
      {
        path: '/services/lead-entry/:id',
        element: <ServicesEligibilityForm />,
      },
      {
        path: '/services/eligibility-check/:id',
        element: <EligibilityStatus />,
      },
      { path: '/services/apply/:id', element: <ApplyPortal /> },
      { path: '/lead/listing', element: <LeadListing /> },
      { path: '/lead/transaction', element: <WIPPage /> },
      { path: '/account-settings', element: <AccountSettings /> },
      { path: '/commission/commission-chart', element: <CommissionChart /> },
      { path: '/commission/earning-summary', element: <EarningSummary /> },
      // {
      //   path: '/lead/transaction-history',
      //   element: <TransactionHistory />,
      // },
      {
        path: '/lead/transaction-history',
        element: <LeadReportList />,
      },
      {
        path: '/lead-Details/:id',
        element: <LeadDetails />,
      },
      { path: '/transaction/earning-history', element: <EarningHistory /> },
      { path: '/sub-user', element: <SubUserList /> },
      { path: '/add-sub-user', element: <SubUserAddUpdate /> },
      { path: '/add-sub-user/:id', element: <SubUserAddUpdate /> },
      { path: '/support/tickets', element: <SupportTicketList /> },
      { path: '/support/ticket-priority', element: <TicketPriority /> },
      { path: '/support/ticket-priority-create', element: <AddTicketPriority /> },
      { path: '/support/ticket-priority-update/:id', element: <AddTicketPriority /> },
      { path: '/support/contact', element: <ContactUs /> },
      { path: '/support/tickets-form', element: <SupportTicketForm /> },
      { path: '/chat/:id', element: <ChatBox /> },
      { path: '/support/tickets-form/:id', element: <SupportTicketForm /> },
      {
        path: '/reports/lead-report',
        element: getIsAdmin() ? (
          <AdminTransactionHistory />
        ) : (
          <TransactionHistory />
        ),
      },
      {
        path: '/reports/service-allocation',
        element: getIsAdmin() ? (
          <AdminServiceAllocation />
        ) : (
          <ServiceAllocation />
        ),
      },
      { path: '/reports/commission-report', element: <CommissionReport /> },
      {
        path: 'reports/txn-mis',
        element: getIsAdmin() ? <ImportMIS /> : <ImportMIS />,
      },
      {
        path: 'reports/single-txn-mis',
        element: getIsAdmin() ? <SingleMIS /> : <SingleMIS />,
      },
      {
        path: 'reports/import-txn-mis',
        element: getIsAdmin() ? <Import /> : <Import />,
      },
      { path: '/reports/users-report', element: <UsersReports /> },
      { path: '/wallet-master/wallet-ledger', element: <WalletLedger /> },
      { path: '/wallet-master/user-earnings', element: <UserEarnings /> },
      { path: '/wallet-master/earnings', element: <Earnings /> },
      { path: '/reports/payout-report', element: <PayoutRequest /> },
      { path: '/commission-slab', element: <CommissionList /> },
      { path: '/wallet-master/payout-request', element: <PayoutRequest /> },
      { path: '/enquiries', element: <Enquiry /> },
      { path: '/learning/all-learning', element: <AllLearnings /> },
      { path: '/learning/add', element: <AddLearning /> },
      { path: '/learning/update/:id', element: <AddLearning /> },
      { path: '/learning/completed-learning', element: <LearningStatus /> },
      { path: '/reports/phone-request', element: <PhoneRequest /> },
      // Admin routes
      ...adminRoutes.map(({ path, element }) => ({
        path,
        element: <AdminRoute>{element}</AdminRoute>,
      })),
    ],
  },
];

export default routes;
