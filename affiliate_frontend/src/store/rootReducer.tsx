import { tableReducer } from './ui/table-slice';
import userReducer from './slices/getUserDetails';
import productCategoriesReducer from './slices/Admin/getProductCategories';
import adminReducer from './slices/Admin/getAdminDetails';
import productSubCategoriesReducer from './slices/Admin/getProductSubCategories';
import productDetailsReducer from './slices/Admin/getAllProductDetails';
import userMasterDetailsReducer from './slices/Admin/getUserMasterDetails';
import leadReducer from './slices/getAllLead';
import leadGetById from './slices/leadGetByIdSlice';
import deleteLeadReducer from './slices/deleteLead';
import bankReducer from './slices/getBankDetailsSlice';
import categoryByIdReducer from './slices/Admin/getProductCategorieById';
import productSubCategoriesByIdReducer from './slices/Admin/getSubCategoryById';
import productByIdReducer from './slices/Admin/getProductById';
import categoryAllocationReducer from './slices/Admin/getAllCategoryAllocations';
import userListReducer from './slices/Admin/getAllUserList';
import bizBuddyByBBExecutiveReducer from './slices/Admin/getBizBuddyByExecutive';
import allusersReducer from './slices/Admin/getAllUsers';
import categoryAllocationReducerByID from './slices/Admin/getCategoryAllocationByIdSlice';
import userByIdReducer from './slices/Admin/getUserDetailsById';
import getOrgUserReducer from './slices/Admin/getOrgUserList';
import getOrgUserByIdReducer from './slices/Admin/getOrgUserById';
import CommissionByIdReducer from './slices/Admin/getCommissionById';
import getAllCommissionReducer from './slices/Admin/getAllCommission';
import deleteCommissionReducer from './slices/Admin/deleteCommission';
import getAllTransactionReducer from './slices/Admin/gellAllTransaction';
import deleteOrgUserReducer from './slices/Admin/deleteOrgUser';
import deleteProductCategoryReducer from './slices/Admin/deleteProductCategory';
import deleteProductSubCategoryReducer from './slices/Admin/deleteProductSubCat';
import deleteProductReducer from './slices/Admin/deleteProduct';
import productUrlReducer from './slices/Admin/storeProductUrlsSlice';
import userProductUrlsReducer from './slices/Admin/userProductUrlsSlice';
import getAdminUserSingleByIdReducer from './slices/Admin/getAdminUserSingleById';
import deleteAdminBuddyUserReducer from './slices/Admin/deleteAdminBuddyUser';
import subUserReducer from './slices/getSubUser';
import subUserSingleReducer from './slices/subUserSlice';
import categoryAllocationsCommonReducer from './slices/getCommonCategoryAllocations';
import allSupportTicketsReducer from './slices/getAllSupportTicketSlice';
import getTicketResponseReducer from './slices/getTicketResponse';
import postTicketResponseReducer from './slices/postTicketResponseSlice';
import getAllAdminUsersExportReducer from './slices/Admin/getAdminUsersExport';
import uploadUsersCsvReducer from './slices/Admin/UploadCsvSlice/UploadUsersCsv';
import allPayoutRequestReducer from './slices/getPayoutRequestlist';
import adminLeadTransactionReducer from './slices/Admin/getLeadTransactionHistory';
import transactionsReducer from './slices/Admin/getAllTransactions';
import leadCommissionReducer from './slices/Admin/leadCommissionSlice';
import leadTransactionsReducer from './slices/leadTransactionsSlice';
import leadDetailsReducer from './slices/leadDetailsById';
import serviceAllocationReducer from './slices/serviceAllocationSlice';
import getNotificationsReducer from './slices/getNotificationsSlice';
import getNotificationAsReadReducer from './slices/getNotificationAsReadSlice';
import getDashboardCardDataReducer from './slices/Dashboard/getDashboardCardData';
import userBankDetailsReducer from './slices/Admin/getUserBankDetails';
import leadSubmissionTrendDataReducer from './slices/Dashboard/getLeadSubmissionTrend';
import leadStatusPieDataReducer from './slices/Dashboard/getLeadStatusPieData';
import commissionEarningTrendDataReducer from './slices/Dashboard/getCommissionEarningTrend';
import productCatLeadDataReducer from './slices/Dashboard/getProductCatDashboardData';
import recentActivityDataReducer from './slices/Dashboard/getRecentActivityData';
import deleteNotificationReducer from './slices/deleteNotificationSlice';
import adminServiceAllocationReducer from './slices/Admin/getAdminServiceAllocation';
import getMISDetailsReducer from './slices/Admin/getMISDetails';
import getLMSdataAdminReducer from './slices/Admin/Learnings/getAllLearnings';
import getLearningByIdReducer from './slices/Admin/Learnings/getLearningById';
import PhoneRequest from './slices/Admin/PhoneRequest';
import getCompletedLearningReducer from './slices/Admin/Learnings/getCompletedLearning';
import getAllMarqueeReducer from './slices/Admin/MarqueeApis/getAllMarquee';
import getMarqueeByIdReducer from './slices/Admin/MarqueeApis/getMarqueeById';
import getAllTicketPriorityReducer from './slices/Admin/AdminTicketPriority/getAllTicketPriority';
import getTicketPriorityByIdReducer from './slices/Admin/AdminTicketPriority/getTicketPriorityById';

const rootReducer = {
  table: tableReducer,
  user: userReducer,
  productCategories: productCategoriesReducer,
  getCategoryById: categoryByIdReducer,
  admin: adminReducer,
  productSubCategories: productSubCategoriesReducer,
  productSubCategoriesById: productSubCategoriesByIdReducer,
  productDetails: productDetailsReducer,
  productDetailsById: productByIdReducer,
  userMasterDetails: userMasterDetailsReducer,
  lead: leadReducer,
  leadGetByIdDetails: leadGetById,
  deleteLead: deleteLeadReducer,
  bizBuddyByBBExecutive: bizBuddyByBBExecutiveReducer,
  bank: bankReducer,
  categoryAllocation: categoryAllocationReducer,
  userList: userListReducer,
  allUsers: allusersReducer,
  categoryAllocationById: categoryAllocationReducerByID,
  userById: userByIdReducer,
  getOrgUser: getOrgUserReducer,
  getAllCommission: getAllCommissionReducer,
  getCommissionById: CommissionByIdReducer,
  deleteCommission: deleteCommissionReducer,
  getAllTransaction: getAllTransactionReducer,
  getOrgUserById: getOrgUserByIdReducer,
  getAdminUserSingleById: getAdminUserSingleByIdReducer,
  deleteOrgUser: deleteOrgUserReducer,
  deleteProductCategory: deleteProductCategoryReducer,
  deleteProductSubCategory: deleteProductSubCategoryReducer,
  deleteProductDetail: deleteProductReducer,
  productUrl: productUrlReducer,
  userProductUrls: userProductUrlsReducer,
  deleteAdminBuddyUser: deleteAdminBuddyUserReducer,
  subUser: subUserReducer,
  subUserSingle: subUserSingleReducer,
  categoryAllocationsCommon: categoryAllocationsCommonReducer,
  allSupportTickets: allSupportTicketsReducer,
  ticketResponse: postTicketResponseReducer,
  getTicketResponse: getTicketResponseReducer,
  getAllAdminUsersExport: getAllAdminUsersExportReducer,
  uploadUsersCsv: uploadUsersCsvReducer,
  allPayoutRequest: allPayoutRequestReducer,
  adminLeadTransaction: adminLeadTransactionReducer,
  transactions: transactionsReducer,
  leadCommission: leadCommissionReducer,
  leadTransactions: leadTransactionsReducer,
  leadDetails: leadDetailsReducer,
  ServiceAllocation: serviceAllocationReducer,
  getNotifications: getNotificationsReducer,
  notificationAsRead: getNotificationAsReadReducer,
  dashboardCardData: getDashboardCardDataReducer,
  userBankDetails: userBankDetailsReducer,
  leadSubmissionTrendData: leadSubmissionTrendDataReducer,
  leadStatusPieData: leadStatusPieDataReducer,
  commissionEarningTrendData: commissionEarningTrendDataReducer,
  productCatLeadData: productCatLeadDataReducer,
  recentActivityData: recentActivityDataReducer,
  deleteNotification: deleteNotificationReducer,
  adminServiceAllocation: adminServiceAllocationReducer,
  MISDetails: getMISDetailsReducer,
  getLMSdataAdmin: getLMSdataAdminReducer,
  getLearningById: getLearningByIdReducer,
  phoneRequest: PhoneRequest,
  getCompletedLearning: getCompletedLearningReducer,
  getAllMarquee: getAllMarqueeReducer,
  getMarqueeById: getMarqueeByIdReducer,
  getAllTicketPriority: getAllTicketPriorityReducer,
  getTicketPriorityById: getTicketPriorityByIdReducer,
};
export default rootReducer;
