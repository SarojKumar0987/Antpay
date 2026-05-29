<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\User\BankAccountController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\User\UserController;
use App\Http\Controllers\Auth\User\LeadsController;
use App\Http\Controllers\Auth\User\LeadAdditionalController;
use App\Http\Controllers\Transaction\WalletLedgerController;
use App\Http\Controllers\Transaction\PayoutController;
use App\Http\Controllers\Auth\User\UserTicketController;
use App\Http\Controllers\Auth\User\UserDashboardController;
use App\Http\Controllers\Auth\Admin\LmsController;
use App\Http\Controllers\Auth\User\UserLmsController;
use App\Http\Controllers\Auth\Admin\MarqueeController;
use App\Http\Controllers\Auth\Admin\NotificationController;
use App\Http\Controllers\Auth\User\UserNotificationController;
use App\Http\Controllers\Auth\Admin\AdminTicketController;
use App\Http\Controllers\Auth\Admin\AdminController;
use App\Http\Controllers\Auth\SearchDBController;
use App\Http\Controllers\Auth\User\DashboardController;

use App\Http\Controllers\Auth\Admin\TicketController;
use App\Http\Controllers\Auth\Admin\AdminUserController;
use App\Http\Controllers\Auth\Admin\ProductSubCategoryController;
use App\Http\Controllers\Auth\Admin\ProductCategoryController;
use App\Http\Controllers\Auth\Admin\ProductController;
use App\Http\Controllers\Auth\Admin\ProductLeadController;
use App\Http\Controllers\Auth\Admin\ProductCommissionController;
use App\Http\Controllers\Auth\Admin\UserProductCategoryAllocationController;
use App\Http\Controllers\Auth\Admin\UserProductUrlController;
use App\Http\Controllers\Auth\User\AllocatedServicesController;
use App\Http\Controllers\Auth\Admin\ContactDataController;
use App\Http\Controllers\Auth\Admin\BulkUserController;
use App\Http\Controllers\Auth\Admin\AdminDashboardController;
use App\Http\Controllers\Auth\Admin\MIS_TXNController;
use App\Http\Controllers\Auth\Admin\EnquiryController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::post('/send-otp', [AuthController::class, 'SendOTP']);
Route::post('/verify-otp', [AuthController::class, 'VerifyOTP']);
Route::post('/register', [AuthController::class, 'Register']);
Route::post('/login', [AuthController::class, 'Login']);
// Route::get('/lead-index', [LeadsController::class, 'GetLeadindex']);

Route::post('/login-otp', [AuthController::class, 'LoginOTP']);
Route::post('/send-password', [AuthController::class, 'SendReset']);
Route::post('/reset-password', [AuthController::class, 'ResetPassword']);
Route::post('/refresh-token', [AuthController::class, 'RefreshToken']);
Route::get('/product-category/list', [ProductCategoryController::class, 'show_List']);
Route::get('/sub-category/list', [ProductSubCategoryController::class, 'SubCategory_list']);
Route::get('/product-list', [ProductController::class, 'productList']);
Route::post('/lead-update', [LeadsController::class, 'LeadUpdate']);
// Route::get('/product-commission', [ProductCommissionController::class, 'index']);
Route::get('/category-allocations', [UserProductCategoryAllocationController::class, 'list']);
Route::get('/show/admin-contact-data', [ContactDataController::class, 'listforadmin']);
Route::get('/show/contact-details', [ContactDataController::class, 'listforuser']);

Route::get('/show/contact-data', [ContactDataController::class, 'listforuser']);

Route::get('/lead-singleindex/{id}', [LeadsController::class, 'LeadGetSingle']);

Route::delete('/lead-delete/{lead_id}', [LeadsController::class, 'LeadDelete']);
Route::get('/search-all', [SearchDBController::class, 'searchAll']);

// Third Party API
Route::post('/loan-processed', [LeadsController::class, 'ProcessedLoan']);
Route::post('store-enquiry', [EnquiryController::class, 'store']);


// User Authentication Routes
Route::prefix('user')->middleware(['auth:user'])->group(function () {
    Route::get('/leads-trend', [UserDashboardController::class, 'leadsTrends']);
    Route::get('/lead-list', [UserDashboardController::class, 'leadlistings']);
    Route::get('/commission-total', [UserDashboardController::class, 'CommissionTotals']);
    Route::get('/leads-summary', [UserDashboardController::class, 'leadsSummarys']);
    Route::get('/lead-status-pie', [UserDashboardController::class, 'leadStatusPies']);

    Route::get('/details', [UserController::class, 'UserDashboard']);
    Route::post('/logout/{id}', [UserController::class, 'UserLogout']);
    Route::post('/change-password', [UserController::class, 'UserChangePassword']);
    Route::post('/update/{id}', [UserController::class, 'UserUpdate']);
    Route::post('/update-self', [UserController::class, 'UpdateSelf']);
    Route::post('/store-executive', [UserController::class, 'UserStore']);
    Route::get('/user-executive', [UserController::class, 'UserExecutive']);
    Route::get('/executive-parent/{id}', [UserController::class, 'UserByParentId']);
    Route::get('/user-category-allocations/{id}', [UserProductCategoryAllocationController::class, 'category_show_by_id']);
    Route::post('/create-bankaccounts', [BankAccountController::class, 'BankCreate']);
    Route::post('/update-bankaccounts/{id}', [BankAccountController::class, 'BankUpdate']);
    Route::get('/bank-single', [BankAccountController::class, 'BankView']);
    Route::get('/earnings', [BankAccountController::class, 'UserEarnings']);

    Route::post('/lead-store', [LeadsController::class, 'LeadStore']);
    Route::post('/lead-verify', [LeadsController::class, 'LeadStoreVerify']);
    Route::post('/lead-qualify/{id}', [LeadsController::class, 'CheckLeadQualification']);
    Route::get('/lead-index', [LeadsController::class, 'GetLeadindex']);
    Route::post('/lead-update', [LeadsController::class, 'LeadUpdate']);
    Route::get('/all-leads-txns', [LeadsController::class, 'TransactionsLeads']);
    Route::get('/applyproducts-leads/{id}', [LeadsController::class, 'LeadAdditionalSingle']);

    Route::post('/lead-additional', [LeadAdditionalController::class, 'LeadAdditionalStore']);
    Route::get('/lead-product-transaction', [LeadAdditionalController::class, 'GetLeadAdditional']);
    Route::post('/lead-additional-update', [LeadAdditionalController::class, 'LeadAdditionalUpdate']);
    Route::get('/lead-commission', [LeadAdditionalController::class, 'LeadAdditionalAmount']);

    Route::post('/transaction-debit', [WalletLedgerController::class, 'UserDebit']);
    Route::get('/details-transaction', [WalletLedgerController::class, 'UserDetails']);
    Route::get('/all-transaction', [WalletLedgerController::class, 'AllTransaction']);

    // product -allocation
    Route::get('/product-urls', [UserProductUrlController::class, 'getByUser']);
    Route::get('/allocated_services', [AllocatedServicesController::class, 'getApplicationFormatsByUser']);

    Route::get('/tickets', [UserTicketController::class, 'index']);
    Route::post('/tickets', [UserTicketController::class, 'store']);
    Route::get('/tickets/{id}', [UserTicketController::class, 'show']);
    Route::post('/tickets/{id}/response', [UserTicketController::class, 'addResponse']);
    Route::post('/tickets/{id}/status', [UserTicketController::class, 'updateStatus']);

    Route::get('/product-commission', [ProductCommissionController::class, 'index']);

    Route::post('/payout-store', [PayoutController::class, 'PayoutStore']);
    Route::get('/list-payout', [PayoutController::class, 'PayoutIndex']);

    Route::get('/leads-export', [LeadsController::class, 'LeadsRowsJson']);
    Route::get('/leadadditional-export', [LeadAdditionalController::class, 'LeadAdditionalsRowsJson']);
    Route::get('/wallet-export', [WalletLedgerController::class, 'WalletLedgerRowsJson']);
    Route::get('/notifications', [UserNotificationController::class, 'index']);

    Route::post('/notifications/read/{id}', [UserNotificationController::class, 'markAsRead']);
    Route::get('/dashboard/recent-activity', [DashboardController::class, 'recentActivity']);
    Route::get('/dashboard/lead-status-pie', [DashboardController::class, 'lead_status']);
    Route::get('/dashboard/leads-by-category', [DashboardController::class, 'leadsSummary']);
    Route::get('/dashboard/lead-status-pie', [DashboardController::class, 'leadStatusPie']);
    Route::get('/dashboard/leads-trend', [DashboardController::class, 'leadsTrend']);
    Route::get('/dashboard/commission-trend', [DashboardController::class, 'commissionTrend']);
    Route::get('/ticket-list', [TicketController::class, 'index']);

    Route::get('/lms', [UserLmsController::class, 'index']);
    Route::get('/single-lms/{id}', [UserLmsController::class, 'singleLms']);
    Route::get('/notify-list', [MarqueeController::class, 'index']);
    Route::get('/ticket-list', [TicketController::class, 'index']);

});

// Admin Authentication Routes
Route::prefix('admin')->middleware(['auth:admin'])->group(function () {
    Route::get('/leads-trending', [AdminDashboardController::class, 'leadsTrending']);
    Route::get('/lead-listing', [AdminDashboardController::class, 'leadListingData']);
    Route::get('/commission-totaling', [AdminDashboardController::class, 'CommissionTotaling']);
    Route::get('/leads-summarying', [AdminDashboardController::class, 'leadsSummarying']);
    Route::get('/lead-pie', [AdminDashboardController::class, 'leadStatusPieing']);

    Route::get('/details', [AdminController::class, 'Dashboard']);
    Route::post('/logout/{id}', [AdminController::class, 'Logout']);
    Route::get('/user-single/{user_id}', [AdminUserController::class, 'ShowSingleUser']);
    Route::get('/user-listing', [AdminUserController::class, 'UserListing']);

    Route::get('/lead-commission', [LeadAdditionalController::class, 'LeadAdditionalAmount']);

    Route::get('/lead-index', [LeadsController::class, 'GetLeadindex']);
    Route::post('/lead-adminupdate', [LeadsController::class, 'LeadUpdateAdmin']);
    Route::get('/all-leads-txns', [LeadsController::class, 'TransactionsLeads']);
    Route::get('/applyproducts-leads/{id}', [LeadsController::class, 'LeadAdditionalSingle']);

    Route::get('/lead-product-transaction', [LeadAdditionalController::class, 'GetLeadAdditional']);
    Route::post('/lead-additional-users', [LeadAdditionalController::class, 'GetSingleLeadAdditional']);
    Route::post('/additional-update/{id}', [LeadAdditionalController::class, 'UpdateAdditional']);

    Route::get('/bank-alldetails', [BankAccountController::class, 'getUserBankAccounts']);
    Route::post('/bank-singleindex', [BankAccountController::class, 'AdminSingleUserBank']);

    Route::post('/transaction', [WalletLedgerController::class, 'TransactionForm']);
    Route::get('/single-transaction/{user_id}', [WalletLedgerController::class, 'ReadUserDetails']);
    Route::get('/all-transaction', [WalletLedgerController::class, 'AllTransaction']);

    Route::post('/admin-store', [AdminController::class, 'AdminStore']);
    Route::get('/buddy-type', [AdminController::class, 'getBuddyUsers']);
    Route::post('/create-buddy', [AdminController::class, 'UserStore']);
    Route::post('/change-password', [AdminController::class, 'AdminChangePassword']);
    Route::get('/user-index', [AdminUserController::class, 'Userindex']);
    Route::post('/user-update', [AdminUserController::class, 'UserUpdate']);
    Route::delete('/user-delete/{user_id}', [AdminUserController::class, 'Userdestroy']);
    Route::post('/assign-user', [AdminUserController::class, 'AssignProductToUser']);

    Route::post('/admin-update', [AdminController::class, 'AdminUpdate']);
    Route::get('/user-listing', [AdminUserController::class, 'UserListing']);
    Route::get('/admin-listing', [AdminController::class, 'show_admin']);


    Route::post('/admin-update/{admin_id}', [AdminController::class, 'AdminUpdate']);
    Route::delete('/admin-delete/{admin_id}', [AdminController::class, 'AdminDelete']);
    Route::get('/get-admin-by-/{id}', [AdminController::class, 'getUserbyId']);

    Route::delete('/delete-admin-by-/{id}', [AdminController::class, 'deleteUserbyId']);
    Route::post('/update-admin-by-/{id}', action: [AdminController::class, 'updateAdminbyId']);

    //contact data
    Route::post('/store/contact-data', [ContactDataController::class, 'store']);
    Route::put('/update/contact-data/{id}', [ContactDataController::class, 'updatecontact']);
    Route::delete('/delete/contact-data/{id}', [ContactDataController::class, 'deletecontactdetails']);
    //product category data
    Route::post('/product-category/store', [ProductCategoryController::class, 'store']);
    Route::get('/product-category/list', [ProductCategoryController::class, 'show_List']);
    Route::get('/product-category/list/{id}', [ProductCategoryController::class, 'show_by_id']);
    Route::post('/product-category/update/{id}', [ProductCategoryController::class, 'update']);
    Route::delete('/product-category/delete/{id}', [ProductCategoryController::class, 'destroy']);
    Route::get('/product-category/active', [ProductCategoryController::class, 'activeList']);
    Route::get('/product-category/inactive', [ProductCategoryController::class, 'inactiveList']);


    // sub product category data


    Route::post('/sub-category/store', [ProductSubCategoryController::class, 'store']);
    Route::get('/sub-category/list', [ProductSubCategoryController::class, 'SubCategory_list']);
    Route::get('/sub-category/list/{id}', [ProductSubCategoryController::class, 'show_by_id']);
    Route::get('/sub-category/active', [ProductSubCategoryController::class, 'SubCategory_activeList']);
    Route::get('/sub-category/inactive', [ProductSubCategoryController::class, 'SubCategory_inactiveList']);
    Route::post('/sub-category/update/{id}', [ProductSubCategoryController::class, 'updateSubCategory']);
    Route::delete('/sub-category/delete/{id}', [ProductSubCategoryController::class, 'deleteSubCategory']);

    // add product

    Route::post('/product-store', [ProductController::class, 'store']);
    Route::post('/product-update/{id}', [ProductController::class, 'update']);
    Route::delete('/product-delete/{id}', [ProductController::class, 'delete']);
    Route::patch('/product-status/{id}', [ProductController::class, 'updateStatus']);
    Route::get('/product-list', [ProductController::class, 'productList']);
    Route::get('/product-list/{id}', [ProductController::class, 'show_by_id']);



    Route::get('/product-commission', [ProductCommissionController::class, 'index']);
    Route::get('/product-commission/{id}', [ProductCommissionController::class, 'show_by_id']);
    Route::post('/product-commission/store', [ProductCommissionController::class, 'store']);
    Route::put('/product-commission/update/{id}', [ProductCommissionController::class, 'update']);
    Route::delete('/product-commission/delete/{id}', [ProductCommissionController::class, 'destroy']);


    //product categry allocation

    Route::post('/allocate-category', [UserProductCategoryAllocationController::class, 'store']);
    Route::put('/update-allocate-category/{id}', [UserProductCategoryAllocationController::class, 'update']);
    Route::delete('/delete-category-allocation/{id}', [UserProductCategoryAllocationController::class, 'destroy']);
    Route::get('/category-allocations', [UserProductCategoryAllocationController::class, 'list']);
    Route::get('/category-allocations/{id}', [UserProductCategoryAllocationController::class, 'show_by_id']);
    // fetch user details
    Route::get('/user-list', [AdminUserController::class, 'showall_users']);

    // user product urls
    Route::post('/user-product-urls/store', [UserProductUrlController::class, 'store']);
    Route::get('/admin-product-urls/{userId}', [UserProductUrlController::class, 'getByAdmin']);
    Route::get('/user-product-urls', [UserProductUrlController::class, 'index']);

    Route::put('/user-product-urls/bulk-update', [UserProductUrlController::class, 'bulkUpdate']);
    // Ticket
    Route::get('/tickets', [AdminTicketController::class, 'index']);
    Route::get('/tickets/{id}', [AdminTicketController::class, 'show']);
    Route::post('/tickets/{id}/assign', [AdminTicketController::class, 'assign']);
    Route::post('/tickets/{id}/response', [AdminTicketController::class, 'addResponse']);
    Route::post('/tickets/{id}/status', [AdminTicketController::class, 'updateStatus']);

    Route::post('/user-bulk-upload', [BulkUserController::class, 'bulkUploads']);


    Route::post('/payout-update/{id}', [PayoutController::class, 'PayoutUpdate']);
    Route::get('/list-payout', [PayoutController::class, 'PayoutIndex']);
    Route::get('/payouts/{id}', [PayoutController::class, 'PayoutShow']);
    Route::put('/status-payouts/{id}', [PayoutController::class, 'PayoutStatusUpdate']);


    Route::get('/leads-export', [LeadsController::class, 'LeadsRowsJson']);
    Route::get('/product-urls-export', [UserProductUrlController::class, 'ProductUrlRowsJson']);
    Route::get('/bank-export', [BankAccountController::class, 'BanksRowsJson']);
    Route::get('/leadadditional-export', [LeadAdditionalController::class, 'LeadAdditionalsRowsJson']);
    Route::get('/user-export', [AdminUserController::class, 'UsersRowsJson']);
    Route::get('/walletledger-export', [WalletLedgerController::class, 'WalletLedgerRowsJson']);

   Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read/{id}', [NotificationController::class, 'markAsRead']);
    Route::get('/user-notifications', [NotificationController::class, 'userNotifications']);
    Route::get('/notifications/all', [NotificationController::class, 'getAllNotifications']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'deleteNotification']);

    Route::get('/allocated-users', [AllocatedServicesController::class, 'AllocatedUsers']);
    Route::get('/dashboard/recent-activity', [AdminDashboardController::class, 'recentActivity']);

    Route::post('/mis-txn-upload', [MIS_TXNController::class, 'uploadMISData']);
    Route::get('/mis-txn-count', [MIS_TXNController::class, 'getMISDataCount']);
    Route::get('/mis-details', [MIS_TXNController::class, 'getMISDetails']);
    Route::post('/mis-manual-mapping', [MIS_TXNController::class, 'getLeadMatches']);
    Route::post('/mis-manual-update', [MIS_TXNController::class, 'mapAndUpdateLeadData']);
    Route::post('/mis-unmap', [MIS_TXNController::class, 'unmapAndResetLeadData']);
    Route::post('/mis-discard', [MIS_TXNController::class, 'discardMIS']);


    // admin side LMS routes
    Route::post('/storelms', [LmsController::class, 'store']);
    Route::post('/updatelms/{id}', [LmsController::class, 'update']);
    Route::delete('/deletelms/{id}', [LmsController::class, 'destroy']);
    Route::get('/lms', [LmsController::class, 'index']);
    Route::get('/single-lms/{id}', [LmsController::class, 'singleLms']);
    Route::post('/phone-request', [AdminController::class, 'phoneRequest']);
    Route::get('/phone-request', [AdminController::class, 'getPhoneRequests']);

    Route::get('all-enquiries', [EnquiryController::class, 'List']);
    Route::delete('delete-enquiry/{id}', [EnquiryController::class, 'destroy']);
    Route::get('/lms-status', [LmsController::class, 'lmstiming']);
    Route::post('/marquee-store', [MarqueeController::class, 'store']);
    Route::get('/marquee-list', [MarqueeController::class, 'index']);
    Route::put('/marquee-update/{id}', [MarqueeController::class, 'update']);
    Route::delete('/marquee-delete/{id}', [MarqueeController::class, 'destroy']);
    Route::post('/store-ticket', [TicketController::class, 'store']);
    Route::get('/ticket-list', [TicketController::class, 'index']);
    Route::put('/ticket-update/{id}', [TicketController::class, 'update']);
    Route::delete('/ticket-delete/{id}', [TicketController::class, 'destroy']);
    Route::get('/marquees-list/{id}', [MarqueeController::class, 'show']);
    Route::get('/ticket-list/{id}', [TicketController::class, 'show']);

});

