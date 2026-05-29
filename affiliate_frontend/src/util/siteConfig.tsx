// Optional check
export const BASE_URL = import.meta.env.VITE_BASE_URL;

export const IMG_URL = `${BASE_URL}/storage`;
export const USER_ROLE_TYPE = '1';
export const ADMIN_ROLE_TYPE = '2';
export const USER_TOKEN = 'access_token';
export const REFRESH_TOKEN = 'refresh_token';
export const ADMIN_TOKEN = 'access_token';
export const USER_TYPE = 'user_type';
export const BUDDY = '1';
export const BIZBUDDY = '2';
export const BIZBUDDY_EXECUTIVE = '3';

const siteConfig = {
  USER_ALREADY_REGISTERED: 'User OTP Verified Successfully',
  USER_NOT_REGISTERED:
    'User OTP Verified Successfully, Please Complete Your Registration.',
  ADMIN_ROLE_MESSAGE: 'Admin OTP Verified Successfully',
  ADMIN_ROLE_MESSAGE_EMAIL_LOGIN: 'Login Successful, Welcome To Your Dashboard.',
  USER_PHONE_SEND_OTP: `/api/send-otp`,
  USER_VERIFY: `/api/verify-otp`,
  REGISTER: `/api/register`,
  USER_LOGIN: `/api/login`,
  USER_LOGIN_EMAIL_VERIFY: `/api/login-otp`,
  UPDATE_USER_DETILS: `/api/user/update`,
  USER_LEAD_STORE: `/api/user/lead-store`,
  USER_LEAD_UPDATE: `/api/lead-update`,
  USER_LEAD_VERFIY: `/api/user/lead-verify`,
  LEAD_DELETE: `/api/lead-delete`,
  GET_LEAD_SINGLEINDEX: `/api/lead-singleindex`,
  USER_CHANGE_PASSWORD: `/api/user/change-password`,
  USER_LEAD_ADDITIONAL: `/api/user/lead-additional`,
  USER_LEAD_LIST: `/api/user/lead-index`,
  POST_USER_STORE_EXECUTIVE: `/api/user/store-executive`,
  GET_ALL_SUB_USER: `/api/user/user-executive`,
  SUB_USER_UPDATE: `/api/user/update`,
  GET_SUB_USER_BY_ID: `/api/user/executive-parent`,
  POST_SUPPORT_TICKET: `/api/user/tickets`,
  GET_ALL_TICKET_USER: `/api/user/tickets`,
  GET_ALL_TICKET_ADMIN: `/api/admin/tickets`,
  POST_TICKET_RESPONSE_USER: `/api/user/tickets`,
  POST_TICKET_RESPONSE_ADMIN: `/api/admin/tickets`,
  GET_TICKET_RESPONSE_ADMIN: `/api/admin/tickets`,
  GET_TICKET_RESPONSE_USER: `/api/user/tickets`,
  UPDATE_TICKET_STATUS_BY_ADMIN: `/api/admin/tickets`,
  UPDATE_TICKET_STATUS_BY_USER: `/api/user/tickets`,
  GET_PRODUCT_COMMISSION_DETAILS_USER: `/api/user/product-commission`,
  GET_ALL_LEAD_TXNS_ADMIN: '/api/admin/all-leads-txns',
  GET_ALL_LEAD_TXNS_USER: '/api/user/all-leads-txns',
  GET_LEAD_TXNS_ADMIN: `/api/admin/applyproducts-leads`,
  GET_LEAD_TXNS_USER: `/api/user/applyproducts-leads`,
  GET_NOTIFICATIONS_ADMIN: '/api/admin/notifications',
  GET_NOTIFICATIONS_USER: '/api/user/notifications',
  MARK_NOTIFICATION_AS_READ_ADMIN: '/api/admin/notifications/read',
  MARK_NOTIFICATION_AS_READ_USER: '/api/user/notifications/read',
  DELETE_NOTIFICATION_ADMIN: '/api/admin/notifications',
  DELETE_NOTIFICATION_USER: '/api/user/notifications',
  NOTIFICATION_USER_BY_ADMIN: '/api/admin/user-notifications',

  // Admin //
  ADMIN_LEAD_LIST: `/api/admin/lead-index`,
  UPDATE_ADMIN_DETILS: `/api/admin/admin-update`,
  ALLOCATE_CATEGORY: `/api/admin/allocate-category`,
  GET_CATEGORY_ALLOCATION: `/api/admin/category-allocations`,
  LEAD_UPDATE_STATUS_ADMIN: `/api/admin/lead-adminupdate`,
  GET_USER_PRODUCT_URLS: `/api/admin/admin-product-urls`,
  GET_USER_PRODUCT_URLS_OF_USER_PORTAL: `/api/user/product-urls`,
  STORE_PRODUCT_URLS: `/api/admin/user-product-urls/store`,
  GET_ALL_TRANSACTIONS: `/api/user/all-transaction`,
  LEAD_COMMISSION_ADMIN: '/api/admin/lead-commission',
  LEAD_COMMISSION_USER: '/api/user/lead-commission',

  GET_USER_CATEGORY_ALLOCATIONS: '/api/user/user-category-allocations',

  // Product Categories end points
  PRODUCT_CATEGORIES: `/api/product-category/list`,
  PRODUCT_CATEGORIES_BY_ID: `/api/admin/product-category/list`,
  CREATE_PRODUCT_CATEGORY: `/api/admin/product-category/store`,
  UPDATE_PRODUCT_CATEGORY: `/api/admin/product-category/update`,
  DELETE_PRODUCT_CATEGORY: `/api/admin/product-category/delete`,

  // Product Sub Categories end points
  PRODUCT_SUB_CATEGORIES: `/api/sub-category/list`,
  PRODUCT_SUB_CATEGORIES_BY_ID: `/api/admin/sub-category/list`,
  CREATE_PRODUCT_SUB_CATEGORIES: `/api/admin/sub-category/store`,
  UPDATE_PRODUCT_SUB_CATEGORIES: `/api/admin/sub-category/update`,
  DELETE_PRODUCT_SUB_CATEGORIES: `/api/admin/sub-category/delete`,
  ADDITIONAL_UPDATE_ADMIN: `/api/admin/additional-update`,

  // Product Details end points
  GET_PRODUCT_DETAILS: `/api/product-list`,
  GET_PRODUCT_DETAILS_BY_ID: `/api/admin/product-list`,
  CREATE_PRODUCT_DETAILS: `/api/admin/product-store`,
  UPDATE_PRODUCT_DETAILS: `/api/admin/product-update`,
  DELETE_PRODUCT_DETAILS: `/api/admin/product-delete`,

  //Product Commission Master Details
  GET_PRODUCT_COMMISSION_DETAILS: `/api/admin/product-commission`,
  GET_PRODUCT_COMMISSION_DETAILS_BY_ID: `/api/admin/product-commission`,
  CREATE_PRODUCT_COMMISSION_DETAILS: `/api/admin/product-commission/store`,
  UPDATE_PRODUCT_COMMISSION_DETAILS: `/api/admin/product-commission/update`,
  DELETE_PRODUCT_COMMISSION_DETAILS: `/api/admin/product-commission/delete`,

  // User Master Details
  GET_ALL_USER_MASTER: `/api/admin/user-index`,
  GET_ALL_USER_List: `/api/admin/user-list`,
  POST_USER_DETAILS: `/api/admin/create-buddy`,
  UPDATE_USER_DETAILS: `/api/admin/user-update`,
  DELETE_USER_DETAILS: `/api/admin/user-delete`,
  GET_BIZ_BUDDY_BY_EXECUTIVE: `/api/admin/buddy-type`,

  // Admin Create User
  POST_ADMIN_STORE: `/api/admin/admin-store`,
  GET_ADMIN_ORG_LISTING: `/api/admin/admin-listing`,
  GET_ADMIN_ORG_LISTING_BY_ID: `/api/admin/get-admin-by-`,
  UPDATE_ADMIN_ORG_USER: `/api/admin/update-admin-by-`,
  DELETE_ADMIN_ORG_USER: `/api/admin/delete-admin-by-`,
  Userdetail: `/api/admin/user-single`,

  // Fetch All users
  GET_ALL_USERS: `/api/admin/user-listing`,
  GET_ALL_USERS_BY_ID: `/api/admin/get-admin-by-`,
  GET_ADMIN_USER_SINGLE_BY_ID: `api/admin/user-single`,

  //tranction
  POST_TRANSACTION_CREDIT_OR_DEBIT: `/api/admin/transaction`,
  GET_ALL_TRANSACTION: `/api/admin/all-transaction`,

  //user-transaction
  GET_ALL_USER_TRANSACTION: `/api/user/all-transaction`,

  //Admin Lead Transaction
  GET_ADMIN_LEAD_TRANSACTION: `/api/admin/lead-product-transaction`,

  //User Lead Transaction
  GET_USER_LEAD_TRANSACTION: `/api/user/lead-product-transaction`,

  //All export data endpoints
  GET_EXPORT_SERVICE_ALLOCATION_DATA: `/api/admin/product-urls-export`,
  GET_EXPORT_USER_DATA: `/api/admin/user-export`,

  //User Payout Endpoints
  GET_PAYOUT_LIST: `/api/user/list-payout`,
  POST_PAYOUT_REQUEST: `/api/user/payout-store`,

  //Admin Payout request endppoint
  GET_PAYOUT_LIST_ADMIN: `/api/admin/list-payout`,

  //User Service Allocation Endpoints
  GET_SERVICE_ALLOCATION_LIST: `/api/user/allocated_services`,

  //Admin Service Allocation Endpoints
  GET_ADMIN_SERVICE_ALLOCATION_LIST: `/api/admin/allocated-users`,

  // user lead qualify endpoint
  CHECK_LEAD_QUALIFY: '/api/user/lead-qualify',

  //user dashboard endpoint
  GET_USER_CARD_DATA_DASHBOARD: '/api/user/lead-list',
  GET_LEAD_SUBMISSION_TREND_DATA_DASHBOARD: '/api/user/leads-trend',
  GET_LEAD_STATUS_PIE_DATA_DASHBOARD: '/api/user/lead-status-pie',
  GET_COMMISSION_EARNING_TREND_DATA_DASHBOARD: '/api/user/commission-total',
  GET_LEAD_BY_PRODUCT_CAT_DATA_DASHBOARD: '/api/user/leads-summary',
  GET_RECENT_ACTIVITY_DATA_DASHBOARD: '/api/user/dashboard/recent-activity',

  //admin dashboard endpoint
  GET_ADMIN_CARD_DATA_DASHBOARD: '/api/admin/lead-listing',
  GET_LEAD_SUBMISSION_TREND_DATA_ADMIN_DASHBOARD: '/api/admin/leads-trending',
  GET_LEAD_STATUS_PIE_DATA_ADMIN_DASHBOARD: '/api/admin/lead-pie',
  GET_COMMISSION_EARNING_TREND_DATA_ADMIN_DASHBOARD:
    '/api/admin/commission-totaling',
  GET_LEAD_BY_PRODUCT_CAT_DATA_ADMIN_DASHBOARD: '/api/admin/leads-summarying',
  GET_RECENT_ACTIVITY_DATA_ADMIN_DASHBOARD: '/api/admin/dashboard/recent-activity',

  //user-portal userdetails endpoint
  GET_USER_DETAILS: `/api/user/details`,

  //admin-portal userdetails endpoint
  GET_ADMIN_USER_BANK_DETAILS: `/api/admin/bank-alldetails`,

  POST_USER_UPLOAD_CSV: `/api/admin/user-bulk-upload`,

  POST_MIS_TRANSACTION: `api/admin/mis-txn-upload`,
  GET_MIS_TRANSACTION: `api/admin/mis-txn-count`,
  GET_MIS_DETAILS: `api/admin/mis-details`,
  POST_MIS_MANNUAL_MAP: `/api/admin/mis-manual-mapping`,
  POST_MIS_UPDATE: `/api/admin/mis-manual-update`,
  POST_MIS_DISCARD: `/api/admin/mis-discard`,
  POST_MIS_UNMAP: `/api/admin/mis-unmap`,
  GET_ENQUIRIES: `/api/admin/all-enquiries`,
  DELETE_ENQUIRIES: `/api/admin/delete-enquiry`,

  // Lesrnings
  GET_ALL_LEARNINGS_ADMIN: `/api/admin/lms`,
  GET_BY_ID_LEARNINGS_ADMIN: `/api/admin/single-lms`,
  POST_LEARNINGS_ADMIN: `/api/admin/storelms`,
  UPDATE_LEARNINGS_ADMIN: `/api/admin/updatelms`,
  DELETE_LEARNINGS_ADMIN: `/api/admin/deletelms`,

  // Phone Request
  POST_PHONE_REQUEST: `/api/admin/phone-request`,
  GET_PHONE_REQUEST: `/api/admin/phone-request`,
  // Completed- Learning
  GET_ALL_COMPLETED_LEARNINGS_ADMIN: `/api/admin/lms-status`,

  // LMS User
  GET_ALL_LEARNINGS_USER: `/api/user/lms`,
  GET_BY_ID_LEARNINGS_USER: `/api/user/single-lms`,

  // Marquee
  GET_ALL_MARQUEE: `/api/admin/marquee-list`,
  GET_ALL_MARQUEE_USER: `/api/user/notify-list`,
  GET_MARQUEE_BY_ID: `/api/admin/marquees-list`,
  POST_MARQUEE: `/api/admin/marquee-store`,
  UPDATE_MARQUEE: `/api/admin/marquee-update`,
  DELETE_MARQUEE: `/api/admin/marquee-delete`,

  // Ticket Priority
  GET_ALL_TICKET_PRIORITY: `/api/admin/ticket-list`,
  GET_ALL_TICKET_PRIORITY_USER: `/api/user/ticket-list`,
  POST_TICKET_PRIORITY: `/api/admin/store-ticket`,
  GET_TICKET_PRIORITY_BY_ID: `/api/admin/ticket-list`,
  UPDATE_TICKET_PRIORITY: `/api/admin/ticket-update`,
  DELETE_TICKET_PRIORITY: `/api/admin/ticket-delete`,

};  

export default siteConfig;
