import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import CustomPagination from '../../custom/CustomPagination';
import CustomTable from '../../custom/CustomTable';
import Notice from '../../custom/Notice';
import Loader from '../../custom';
import { getAllPayoutData } from '../../store/slices/getPayoutRequestlist';
import Badge from '../../custom/Badge';
import WalletPayoutRequest from '../../components/WalletPayoutRequest/WalletPayoutRequest';
import Button from '../../custom/Button';
import { MdAttachMoney } from 'react-icons/md';
import {
  clearBankDetails,
  getBankDetails,
} from '../../store/slices/getBankDetailsSlice';
import {
  getUserMasterDetails,
  clearUserMasterDetails,
} from '../../store/slices/Admin/getUserMasterDetails';
import CustomSearch from '../../custom/CustomSearch';
import {
  getRoleTitle,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';
import { getAllTransactionData } from '../../store/slices/Admin/gellAllTransaction';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import { actionIcons } from '../../custom/CustomAction';
import UpdatePayoutStatusModal from '../../custom/UpdatePayoutStatusModal';

const PayoutRequest: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [IsPayoutRequestModalOpen, setIsPayoutRequestModalOpen] =
    React.useState(false);
  const [searchName, setSearchName] = React.useState('');
  const [highlightedIndex, setHighlightedIndex] = React.useState<number>(-1);
  const [dropdownVisible, setDropdownVisible] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState<string>('');
  const [selectedPayout, setSelectedPayout] = React.useState<any>(null);
  const [openModel, setOpenModal] = React.useState<boolean>(false);
  const [newPayoutRemark, setNewPayoutRemark] = React.useState<string>('');
  const [newPayoutStatus, setNewPayoutStatus] = React.useState<number>();
  const [editingPayout, setEditingPayout] = React.useState<any>(null);
  const {
    data: payoutData,
    loading,
    error,
  } = useSelector(
    (state: RootState) => state.allPayoutRequest, // Adjust based on the slice name in store
  );

  const { data: transaction } = useSelector(
    (state: RootState): { data: any; loading: boolean; error: string | null } =>
      state.getAllTransaction,
  );

  const { userMasterDetails = [] } = useSelector(
    (
      state: RootState,
    ): {
      userMasterDetails: any;
    } => state.userMasterDetails,
  );

  const roleTitle = getRoleTitle();

  useEffect(() => {
    dispatch(getAllTransactionData());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getAllPayoutData({ currentPage, pageSize }));
  }, [dispatch, currentPage, pageSize]);

  useEffect(() => {
    dispatch(getBankDetails());

    return () => {
      dispatch(clearBankDetails());
    };
  }, [dispatch]);

  useEffect(() => {
    if (getIsAdmin()) {
      dispatch(getUserMasterDetails());
    }
    return () => {
      dispatch(clearUserMasterDetails());
    };
  }, [dispatch]);

  // Get latest transaction based on created_at
  const latestTransaction = Array.isArray(transaction)
    ? [...transaction].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )[0]
    : null;

  const userBalance = latestTransaction
    ? parseFloat(latestTransaction.avl_balance)
    : 0;

  const handlePayoutModel = () => {
    setIsPayoutRequestModalOpen(false);
    dispatch(getAllPayoutData({ currentPage, pageSize }));
  };

  function getIsAdmin() {
    return localStorage.getItem('user_type') === '2';
  }

  const isAdmin = getIsAdmin();

  const totalPages = 1;
  const dataToView = payoutData?.data;

  if (error) {
    return <div>Error: {error}</div>;
  }

  const payoutDetails = dataToView || [];

  const renderActions = (t: any) => {
    console.log('data', t);
    return (
      <div className="flex items-center space-x-3.5">
        {['update Status'].map((action) => (
          <ActionIconWithTooltip
            key={action}
            id={t.id}
            action={action}
            onClick={() => {
              setEditingPayout(t);
              setNewPayoutStatus((t.status) || '');
              setOpenModal(true);
              setSelectedPayout(t);
            }}
            icon={actionIcons['updateStatus']}
          />
        ))}
      </div>
    );
  };

  const handleUpdateStatus = () => {
    if (selectedPayout) {
      setNewPayoutRemark(selectedPayout.remarks);
      setNewPayoutStatus(selectedPayout.status);
    }
  };

  const renderMobileCard = (data: any, idx: number) => {
    const details = data || {};
    return (
      <div
        key={idx}
        className="mb-6 rounded-lg border p-6 shadow-md transition-all duration-1000"
      >
        {[
          { label: 'Transaction ID', value: details?.payout_txn_id },
          {
            label: 'Bank Transaction ID',
            value: details?.bank_txn_id || 'N/A',
          },
          {
            label: 'User Name',
            value: details?.user_name,
          },
          {
            label: 'Phone',
            value:
              roleTitle === 'Support Executive' || roleTitle === 'Accountant'
                ? maskPhoneNumber(details?.phone)
                : details?.phone,
          },
          {
            label: 'Bank Name',
            value: details?.bank_name,
          },
          {
            label: 'IFSC',
            value: details?.ifsc_code,
          },
          {
            label: 'Bank Account',
            value: details?.bank_account,
          },
          {
            label: 'Amount',
            value: details?.amount,
          },
          {
            label: 'Remarks',
            value: details?.remarks,
          },
          {
            label: 'Status',
            value: <Badge status={details?.status} type="status" />,
          },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="flex justify-between text-sm text-black dark:text-white mb-2"
          >
            <span className="text-gray-500">{label}:</span>
            <span>{value}</span>
          </div>
        ))}
       {roleTitle === 'Admin' && <div className="mt-4">{renderActions(details)}</div>}
      </div>
    );
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setSearchName('');
    if (value.length >= 3 || value.length === 0) {
      const params = {
        currentPage,
        pageSize,
        search: value,
      };
      dispatch(getAllPayoutData(params));
    }
  };

  const users = userMasterDetails?.data || [];

  const handleUserSelect = (user: any) => {
    setSearchTerm('');
    setSearchName(user.full_name);
    setHighlightedIndex(-1);
    setDropdownVisible(false);
    const params = {
      currentPage,
      pageSize,
      username: user.full_name,
    };
    dispatch(getAllPayoutData(params));
  };
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!searchName || users.length === 0) return;
    const filtered = users
      .filter(
        (user: any) =>
          (user.full_name &&
            user.full_name.toLowerCase().includes(searchName.toLowerCase())) ||
          (user.phone && user.phone.includes(searchName)),
      )
      .slice(0, 5);

    if (e.key === 'ArrowDown') {
      setHighlightedIndex((prev) => (prev + 1) % filtered.length);
      setDropdownVisible(true);
    } else if (e.key === 'ArrowUp') {
      setHighlightedIndex(
        (prev) => (prev - 1 + filtered.length) % filtered.length,
      );
      setDropdownVisible(true);
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      handleUserSelect(filtered[highlightedIndex]);
    }
  };

  const columns = [
    ...(roleTitle === 'Admin'
    ? [
        {
          header: 'Actions',
          accessor: 'actions',
          render: (_: any, row: any) => renderActions(row),
        },
      ]
    : []),
    {
      header: 'Transaction ID',
      accessor: 'payout_txn_id',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.payout_txn_id || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Bank Transaction ID',
      accessor: 'bank_txn_id',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.bank_txn_id || 'N/A';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Name',
      accessor: 'user_name',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.user_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return roleTitle === 'Support Executive' || roleTitle === 'Accountant'
            ? maskPhoneNumber(details?.phone) || ''
            : details?.phone || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Bank Name',
      accessor: 'bank_name',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.bank_name || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'IFSC',
      accessor: 'ifsc_code', // unique accessor
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.ifsc_code || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Bank Account',
      accessor: 'bank_account',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.bank_account;
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Amount',
      accessor: 'amount',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.amount;
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Remarks',
      accessor: 'remarks',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return details?.remarks || '';
        } catch {
          return '';
        }
      },
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (_: any, row: any) => {
        try {
          const details = row || {};
          return <Badge status={details?.status} type="status" />;
        } catch {
          return '';
        }
      },
    },
  ];

  const inputStyle =
    'w-full sm:w-52 rounded border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none dark:bg-boxdark dark:border-strokedark';

  return (
    <>
      <Breadcrumb pageName="Payout Request" />
      {!isAdmin && (
        <div className="flex justify-end">
          <Button
            name="Request Payout"
            icons={<MdAttachMoney />}
            onClick={() => setIsPayoutRequestModalOpen(true)}
          />
        </div>
      )}
      {isAdmin && (
        <div className="flex gap-4">
          <CustomSearch value={searchTerm} onChange={handleSearchChange} />

          <div className="flex justify-start">
            <div className="relative w-full max-w-xs">
              <input
                type="text"
                autoComplete="on"
                // className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Search Name"
                value={searchName}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchName(value);
                  setHighlightedIndex(-1);
                  setDropdownVisible(true);
                  if (value.length === 0) {
                    // Fetch all data when search is cleared
                    dispatch(getAllPayoutData({ currentPage, pageSize }));
                  }
                }}
                onFocus={() => {
                  if (searchName) setDropdownVisible(true);
                }}
                onBlur={() => {
                  setTimeout(() => setDropdownVisible(false), 300);
                }}
                onKeyDown={handleInputKeyDown}
                className={inputStyle}
              />
              <div
                id="user-suggestions"
                className={`absolute z-10 w-full bg-white border border-gray-200 rounded shadow-lg mt-1 ${
                  dropdownVisible && searchName && users.length > 0
                    ? ''
                    : 'hidden'
                }`}
              >
                {searchName && users.length > 0 ? (
                  users
                    .filter(
                      (user: any) =>
                        (user.full_name &&
                          user.full_name
                            .toLowerCase()
                            .includes(searchName.toLowerCase())) ||
                        (user.phone && user.phone.includes(searchName)),
                    )
                    .slice(0, 5)
                    .map((user: any, idx: number) => (
                      <div
                        key={user.id || user.phone}
                        className={`px-4 py-2 cursor-pointer transition-colors ${
                          highlightedIndex === idx
                            ? 'bg-blue-100'
                            : 'hover:bg-blue-50'
                        }`}
                        onMouseDown={() => handleUserSelect(user)}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                      >
                        <span className="font-medium">{user.full_name}</span>
                        <span className="text-gray-500 ml-2">
                          ({user.phone})
                        </span>
                      </div>
                    ))
                ) : (
                  <div className="hidden"></div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col">
        <div className="mb-4">
          <CustomPagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1); // Reset to first page when size changes
            }}
          />
        </div>
        <div className="hidden sm:block rounded-sm border bg-white px-5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          {loading ? (
            <Notice message="Loading..." type="info" />
          ) : Array.isArray(payoutDetails) && payoutDetails.length > 0 ? (
            <CustomTable columns={columns} data={payoutDetails} />
          ) : (
            <Notice type="error" message="No data found" />
          )}
        </div>
        <div className="sm:hidden">
          {/* mobile view */}
          <div className="sm:hidden">
            {Array.isArray(dataToView) && dataToView.length > 0 ? (
              dataToView.map(renderMobileCard)
            ) : (
              <Notice type="error" message="No data found" />
            )}
          </div>
        </div>
      </div>
      {IsPayoutRequestModalOpen && (
        <WalletPayoutRequest
          closeModal={() => handlePayoutModel()}
          userBalance={userBalance}
        />
      )}
      {openModel && (
        <UpdatePayoutStatusModal
          open={openModel}
          onClose={() => setOpenModal(false)}
          onSave={handleUpdateStatus}
          onRefresh={() => dispatch(getAllPayoutData({ currentPage, pageSize }))}
          itemData={editingPayout}
          newPayoutStatus={newPayoutStatus}
          setNewPayoutStatus={setNewPayoutStatus}
          newPayoutRemark={newPayoutRemark}
          setNewPayoutRemark={setNewPayoutRemark}
        />
      )}
    </>
  );
};

export default PayoutRequest;
