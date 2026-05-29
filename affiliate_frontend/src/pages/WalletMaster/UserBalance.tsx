import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearUserMasterDetails,
  getUserMasterDetails,
} from '../../store/slices/Admin/getUserMasterDetails';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import toast from 'react-hot-toast';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { IoIosCloseCircle } from 'react-icons/io';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomTable from '../../custom/CustomTable';
import CustomPagination from '../../custom/CustomPagination';
import Notice from '../../custom/Notice';
import SelectInput from '../../custom/SelectInput';
import TextInput from '../../custom/TextInput';
import CustomFilter from '../../custom/CustomFilter';
import CustomSearch from '../../custom/CustomSearch';
import Button from '../../custom/Button';
import { FaFilter } from 'react-icons/fa6';
import { maskPhoneNumber } from '../../util/commonUtilityFunction';

const transactionTypeOptions = [
  { label: 'Credit', value: 'credit' },
  { label: 'Debit', value: 'debit' },
];

const creditOptions = ['Refund', 'Incentive', 'Commission'];
const debitOptions = ['Deduction', 'Payout'];

const getUserType = (v: string) =>
  v === '1'
    ? 'Buddy'
    : v === '2'
      ? 'Biz Buddy'
      : v === '3' && 'Biz Buddy Executive';

const getTransactionNature = (v: string) => {
  const value = v.trim().toLowerCase();
  return value === 'refund'
    ? '1'
    : value === 'deduction'
      ? '2'
      : value === 'incentive'
        ? '3'
        : value === 'commission'
          ? '4'
          : value === 'payout'
            ? '5'
            : '';
};

const UserBalance: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { userMasterDetails = {}, loading } = useSelector(
    (
      state: RootState,
    ): { userMasterDetails: any; loading: boolean; error: string | null } =>
      state.userMasterDetails,
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = React.useState<any>('');
  const [showAllFilters, setShowAllFilters] = React.useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filters, setFilters] = React.useState({
    user_type: '',
  });
  const [SearchTerm, setSearchTerm] = useState<string>('');

  const handleFieldChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const allFilterOptions = [
    {
      label: 'User Type',
      key: 'user_type',
      options: [
        { label: 'Buddy', value: '1' },
        { label: 'Biz Buddy', value: '2' },
        { label: 'Biz Buddy Executive', value: '3' },
      ],
    },
  ];

  const filterOptions = showAllFilters
    ? allFilterOptions
    : allFilterOptions?.slice(0, 3);

  const applyFilters = () => {
    const payload = {
      ...filters,
      dateRange,
    };
    const value = SearchTerm.length >= 3 ? SearchTerm : '';
    const [start_date, end_date] = dateRange.split(' to ');
    dispatch(
      getUserMasterDetails({
        currentPage,
        pageSize,
        start_date: start_date,
        end_date: end_date,
        buddy_type: payload?.user_type,
        search: value,
      }),
    );
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value.length >= 3 || value.length === 0) {
      const payload = {
        ...filters,
        dateRange,
      };
      const [start_date, end_date] = dateRange.split(' to ');
      dispatch(
        getUserMasterDetails({
          currentPage,
          pageSize,
          start_date: start_date,
          end_date: end_date,
          buddy_type: payload?.user_type,
          search: value,
        }),
      );
    }
  };

  const allUsers = userMasterDetails?.data?.data || [];
  const totalPages = userMasterDetails?.data?.last_page;

  useEffect(() => {
    dispatch(getUserMasterDetails({ currentPage, pageSize, buddy: true }));
    return () => {
      dispatch(clearUserMasterDetails());
    };
  }, [dispatch, currentPage, pageSize]);

  const openModal = async (user: any) => {
    setSelectedUser(user);
    setModalOpen(true);
    const res = await authApi.get(`${siteConfig.Userdetail}/${user.id}`);
    setCurrentBalance(res.data.data.amount);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedUser(null);
  };

  const validationSchema = Yup.object({
    transactionNature: Yup.string()
      .oneOf(['credit', 'debit'])
      .required('Transaction nature is required'),
    transactionType: Yup.string().required('Transaction type is required'),
    amount: Yup.number()
      .positive('Amount must be positive')
      .required('Amount is required')
      .test('funds', 'Amount must be less than current balance', function (value) {
        return this.parent.transactionNature === 'debit'
          ? value < currentBalance
          : true;
      }),
    remarks: Yup.string().required('Remarks are required'),
  });

  const handleSubmit = async (values: any) => {
    if (!selectedUser) return;
    const formData = new FormData();
    formData.append('user_id', selectedUser.id);
    formData.append(
      'transaction_nature',
      values.transactionNature === 'credit' ? '1' : '2',
    );
    formData.append(
      'transaction_type',
      getTransactionNature(values?.transactionType),
    );
    formData.append('balance', values.amount);
    formData.append('transaction_remark', values.remarks);

    try {
      const res = await authApi.post(
        siteConfig.POST_TRANSACTION_CREDIT_OR_DEBIT,
        formData,
      );
      if ([200, 201].includes(res.status)) {
        // toast.success('Transaction successful!');
        closeModal();
        dispatch(getUserMasterDetails({ currentPage, pageSize, buddy: true }));
      }
    } catch {
      toast.error('Transaction failed');
    }
  };
  const getRoleTitle = (() => {
    try {
      const details = JSON.parse(localStorage.getItem('userDetails') || '{}');
      if (!details || !details.role) return 'Unknown Role';
      // If role exists, it's an Admin
      if (details?.role !== undefined) {
        switch (details.role) {
          case '1':
            return 'Admin';
          case '2':
            return 'Support Executive';
          case '3':
            return 'Accountant';
          default:
            return 'Unknown Admin Role';
        }
      }

      return 'Unknown Role';
    } catch {
      return 'Unknown Role';
    }
  })();
  const roleTitle = getRoleTitle;

  const columns = [
    ...(roleTitle !== 'Support Executive'
      ? [
        {
          header: 'Action',
          accessor: 'action',
          render: (_: any, row: any) => (
            <button
              className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
              onClick={() => openModal(row)}
            >
              Record Transaction
            </button>
          ),
        },
      ]
      : []),
    { header: 'Name', accessor: 'full_name' },
    { header: 'User Type', accessor: 'buddy_type', render: getUserType },
    { header: 'Phone', accessor: 'phone', render: (_: any, row: any) => roleTitle === 'Admin' ? row.phone : maskPhoneNumber(row.phone)},
    {
      header: 'Balance',
      accessor: 'amount',
      render: (v: number) => `₹ ${v ?? 0}`,
    },
    { header: 'Email', accessor: 'email' },
  ];


  return (
    <>
      <Breadcrumb pageName="User Transaction" />
      {isFilterVisible && (
        <div>
          <CustomFilter
            dateRange={dateRange}
            dateOption={true}
            allFilterOptions={allFilterOptions.length}
            onDateChange={setDateRange}
            filters={filterOptions}
            filterValues={filters}
            onFieldChange={handleFieldChange}
            onApply={applyFilters}
          />
        </div>
      )}
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <CustomSearch value={SearchTerm} onChange={handleSearchChange} />
        <div className="flex flex-wrap justify-between sm:justify-start items-center w-full sm:w-auto">
          {/* Custom Toggle Filter Switch */}
          <Button
            name={isFilterVisible ? 'Hide Filters' : 'Show Filters'}
            icons={<FaFilter />}
            onClick={() => setIsFilterVisible((prev) => !prev)}
          />
        </div>
      </div>
      <div className="mb-4">
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      </div>
      {/* Desktop Table */}
      <div className="hidden sm:block rounded border bg-white p-4 shadow dark:border-strokedark dark:bg-boxdark">
        {loading ?
          (<Notice type="info" message="Loading data..." />) :
          (<CustomTable columns={columns} data={allUsers} />)
        }
      </div>

      {/* Mobile Cards */}
      <div className="sm:hidden space-y-4">
        {
          loading ? (
            <Notice type="info" message="Loading data..." />
          ) :
            (
                allUsers.length ? (
                  allUsers.map((user: any, idx: number) => (
                    <div
                      key={idx}
                      className="rounded-lg border bg-white dark:bg-boxdark p-4 shadow-md"
                    >
                      {['full_name', 'buddy_type', 'phone', 'amount', 'email'].map(
                        (key, i) => (
                          <div key={i} className="mb-1 text-sm">
                            <p className="font-semibold text-gray-600 dark:text-white capitalize">
                              {key.replace('_', ' ')}
                            </p>
                            <p>
                              {key === 'buddy_type'
                                ? getUserType(user[key])
                                : key === 'amount'
                                  ? `₹ ${user[key] ?? 0}`
                                  : user[key]}
                            </p>
                          </div>
                        ),
                      )}
                      {roleTitle !== 'Support Executive' && (
                        <div className="text-right mt-2">
                          <button
                            className="bg-green-500 hover:bg-green-600 text-white text-sm px-4 py-1 rounded"
                            onClick={() => openModal(user)}
                          >
                            Record Transaction
                          </button>
                        </div>
                      )}

                    </div>
                  ))
                ) : (
                  <Notice type="error" message="No data found" />
                )
            )
        }
      </div>

      {/* Modal */}
      {modalOpen && selectedUser && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div
            className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[95%] sm:w-[80%] md:max-w-[600px] md:max-h-[80vh] p-5 sm:p-6 md:p-8 relative animate-fade-in transition-all max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <IoIosCloseCircle
              className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
              size={26}
              onClick={closeModal}
            />

            <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-6">
              Record Transaction
            </h2>

            {/* User Info Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-white mb-6">
              <div>
                <p className="font-medium text-gray-500 dark:text-gray-400">
                  User Name
                </p>
                <p>{selectedUser.full_name}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500 dark:text-gray-400">
                  Phone
                </p>
                <p>{maskPhoneNumber(selectedUser.phone)}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500 dark:text-gray-400">
                  Current Balance
                </p>
                <p>₹ {currentBalance || 0}</p>
              </div>
            </div>

            {/* Formik Form */}
            <Formik
              initialValues={{
                transactionNature: '',
                transactionType: '',
                amount: '',
                remarks: '',
              }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ values }) => {
                const natureOptions =
                  values.transactionNature === 'credit'
                    ? creditOptions
                    : values.transactionNature === 'debit'
                      ? debitOptions
                      : [];

                return (
                  <Form className="space-y-6">
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <SelectInput
                            label="Transaction Nature"
                            name="transactionNature"
                            options={transactionTypeOptions}
                          />
                        </div>
                        <div>
                          <SelectInput
                            label="Transaction Type"
                            name="transactionType"
                            options={natureOptions.map((label) => ({
                              label,
                              value: label,
                            }))}
                          />
                        </div>
                      </div>
                      
                      {/* Amount field in its own row to ensure proper spacing for error messages */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="relative">
                          <TextInput
                            label="Amount"
                            name="amount"
                            type="number"
                            placeholder="Enter amount"
                          />
                        </div>
                        <div>
                          <TextInput
                            label="Remarks"
                            name="remarks"
                            placeholder="Enter remarks"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between gap-3 pt-4">
                      <button
                        type="button"
                        className="w-1/2 py-2 rounded text-sm text-gray-700 dark:text-white border border-gray-300 dark:border-strokedark hover:bg-gray-100 dark:hover:bg-[#1f1f1f]"
                        onClick={closeModal}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="w-1/2 py-2 rounded text-sm text-white bg-green-500 hover:bg-green-600"
                      >
                        Submit
                      </button>
                    </div>
                  </Form>
                );
              }}
            </Formik>
          </div>
        </div>
      )}
    </>
  );
};

export default UserBalance;