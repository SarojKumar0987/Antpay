import React, { useEffect, useState } from 'react';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store/storeRout';
import { clearLeadData, leadGetById } from '../../store/slices/leadDetailsById';
import { authApi } from '../Authentication/api';
import CustomTable from '../../custom/CustomTable';
import Notice from '../../custom/Notice';
import Loader from '../../custom';
import { IoArrowBack } from 'react-icons/io5';
import { actionIcons } from '../../custom/CustomAction';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';
import ActionIconWithTooltip from '../../custom/ActionIconWithTooltip';
import UpdateModal from '../../custom/UpdateModal';
import MobileDataCard from '../../custom/MobileDataCard';
import {
  getRoleTitle,
  maskPhoneNumber,
} from '../../util/commonUtilityFunction';
import { FaEyeSlash } from 'react-icons/fa';
import { AiOutlineEye } from 'react-icons/ai';
import { Form, Formik } from 'formik';
import TextInput from '../../custom/TextInput';
import * as Yup from 'yup';
import { PhoneRequest } from '../../store/slices/Admin/PhoneRequest';

const LeadDetails: React.FC = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { data, loading } = useSelector(
    (state: RootState) => state.leadDetails,
  );
  const [openModal, setOpenModal] = useState(false);
  const [itemData, setItemData] = useState<any>(null);
  const [newTxnStatus, setNewTxnStatus] = useState<number>();
  const [newTxnRemark, setNewTxnRemark] = useState('');
  const [amount, setAmount] = useState<number>();
  const [txnReferenceNumber, setTxnReferenceNumber] = useState('');
  const [phoneRequestStatus, setPhoneRequestStatus] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);

  const roleTitle = getRoleTitle();

  useEffect(() => {
    if (id) dispatch(leadGetById(id));
    return () => {
      dispatch(clearLeadData());
    };
  }, [dispatch, id]);

  const getIsAdmin = () => {
    return localStorage.getItem('user_type') === '2';
  };

  const handleUpdateStatus = async () => {
    try {
      await authApi.post(
        `${siteConfig.ADDITIONAL_UPDATE_ADMIN}/${itemData.id}`,
        {
          lead_id: id,
          transaction_status: newTxnStatus,
          transaction_remark: newTxnRemark,
          amount,
          transaction_number: txnReferenceNumber,
        },
      );
      // toast.success('Status updated successfully');
      dispatch(leadGetById(id));
      closeModal();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const renderActions = (row: any) => {
    return (
      <div className="flex items-center space-x-3.5">
        {['update Status'].map((action) => (
          <ActionIconWithTooltip
            key={action}
            id={row.id}
            action={action}
            onClick={() => {
              setItemData(row);
              setOpenModal(true);
            }}
            icon={actionIcons['updateStatus']}
          />
        ))}
      </div>
    );
  };

  const closeModal = () => {
    setOpenModal(false);
    setItemData(null);
    setNewTxnRemark('');
    setAmount(undefined);
    setTxnReferenceNumber('');
  };

  const rows =
    data?.data?.products?.map((item: any) => ({
      id: item.id,
      category_name: item.product_names,
      transaction_status_text: item.transaction_status_text,
      transaction_remark: item.transaction_remark,
      updated_at: item.updated_at,
      user_by: item.user_by,
      amount: item.amount,
      transaction_number: item.transaction_number,
      additional_info: Object.entries(item.additional_data ?? {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(', '),
    })) ?? [];

  const columns = [
    ...(roleTitle === 'Admin'
      ? [
          {
            header: 'Actions',
            accessor: 'id',
            render: (_: any, row: any) => renderActions(row),
          },
        ]
      : []),
    {
      header: 'Date',
      accessor: 'updated_at',
      render: (_: any, row: any) => moment(row.updated_at).format('DD-MM-YYYY'),
    },
    { header: 'Applied For', accessor: 'category_name' },
    { header: 'Transaction Remark', accessor: 'transaction_remark' },
    { header: 'Transaction Status', accessor: 'transaction_status_text' },
    { header: 'Lead By', accessor: 'user_by' },
    { header: 'Amount', accessor: 'amount' },
    { header: 'Transaction Number', accessor: 'transaction_number' },
    { header: 'Additional Info', accessor: 'additional_info' },
  ];

  const renderMobileCard = (row: any, idx: number) => (
    <div
      key={idx}
      className="mb-6 rounded-lg border p-6 shadow-md bg-white dark:bg-boxdark dark:border-strokedark"
    >
      {[
        { label: 'Applied For', value: row.category_name },
        { label: 'Transaction Status', value: row.transaction_status_text },
        { label: 'Remark', value: row.transaction_remark ?? 'N/A' },
        {
          label: 'Updated At',
          value: moment(row.updated_at).format('DD-MM-YYYY'),
        },
        { label: 'Additional Info', value: row.additional_info || 'N/A' },
      ].map(({ label, value }) => (
        <div
          key={label}
          className="flex justify-between text-sm text-black dark:text-white mb-2"
        >
          <span className="text-gray-500 dark:text-gray-400">{label}:</span>
          <span className="text-right">{value}</span>
        </div>
      ))}

      {/* Action Button */}
      {getIsAdmin() && (
        <div className="mt-4 flex justify-end items-center space-x-2">
          {renderActions(row)}
          <span className="text-blue-600 font-medium cursor-pointer">
            Update
          </span>
        </div>
      )}
    </div>
  );

  if (loading) return <Loader />;

  return (
    <div className="mx-auto p-4 sm:p-6 bg-white dark:bg-boxdark text-black dark:text-white rounded-xl shadow-md">
      <button
        onClick={() => navigate('/lead/transaction-history')}
        className="flex items-center gap-1 text-sm text-primary border border-primary px-3 py-1.5 rounded-md hover:bg-primary hover:text-white transition-colors"
      >
        <IoArrowBack className="text-base" />
        <span>Back</span>
      </button>

      <h2 className="text-2xl font-bold text-center text-blue-700 dark:text-blue-400 my-4">
        Lead Details
      </h2>

      {data?.data && (
        <div className="mb-6 border rounded p-4 shadow-sm bg-white dark:bg-boxdark dark:border-strokedark">
          <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-4">
            Lead Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            {[
              {
                label: 'Name',
                value: data?.data?.lead?.name ?? data?.data?.name ?? 'N/A',
              },
              {
                label: 'Email',
                value: data?.data?.lead?.email ?? data?.data?.email ?? 'N/A',
              },
              {
                label: 'Phone',
                value: data?.data?.lead?.phone ?? data?.data?.phone ?? 'N/A',
              },
              {
                label: 'PAN No',
                value: data?.data?.lead?.pan_no ?? data?.data?.pan_no ?? 'N/A',
              },
              {
                label: 'City',
                value: data?.data?.lead?.city ?? data?.data?.city ?? 'N/A',
              },
              {
                label: 'State',
                value: data?.data?.lead?.state ?? data?.data?.state ?? 'N/A',
              },
              {
                label: 'Pin Code',
                value:
                  data?.data?.lead?.pin_code ?? data?.data?.pin_code ?? 'N/A',
              },
              {
                label: 'Application Status',
                value: data?.data?.lead?.application_status ?? 'N/A',
              },
              {
                label: 'Applied For',
                value:
                  data?.data?.lead?.sub_category ??
                  data?.data?.sub_category ??
                  'N/A',
              },
            ].map(({ label, value }) => (
              <div key={label}>
                {label === 'Phone' ? (
                  <>
                    <span className="text-gray-500 dark:text-gray-400 font-medium">
                      {label}:
                    </span>
                    {phoneRequestStatus ? (
                      <div className="flex items-center gap-2 w-full">
                        <div>{value}</div>
                        <div
                          className="hover:cursor-pointer"
                          onClick={() => setPhoneRequestStatus(false)}
                        >
                          <FaEyeSlash />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 w-full">
                        <div>
                          {roleTitle === 'Support Executive' ||
                          roleTitle === 'Accountant'
                            ? maskPhoneNumber(value)
                            : value}
                        </div>
                        {(roleTitle === 'Support Executive' ||
                          roleTitle === 'Accountant') && (
                          <div
                            className="hover:cursor-pointer"
                            onClick={() => setShowReasonModal(true)}
                          >
                            <AiOutlineEye />
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-gray-500 dark:text-gray-400 font-medium">
                      {label}:
                    </span>
                    <div>{value}</div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="hidden sm:block">
        {rows.length > 0 ? (
          // @ts-ignore //
          <CustomTable columns={columns} data={rows} />
        ) : (
          <Notice
            type="error"
            message={
              data?.message === 'No additional data found for this lead.'
                ? 'No any application initiated for this lead.'
                : 'No data found'
            }
          />
        )}
      </div>

      <div className="sm:hidden">
        {rows.length > 0 ? (
          rows.map((row: any, idx: number) => (
            <MobileDataCard
              key={idx}
              row={row}
              fields={[
                { label: 'Applied For', accessor: 'category_name' },
                {
                  label: 'Transaction Status',
                  accessor: 'transaction_status_text',
                },
                { label: 'Remark', accessor: 'transaction_remark' },
                { label: 'Updated At', accessor: 'updated_at', isDate: true },
                { label: 'Additional Info', accessor: 'additional_info' },
              ]}
              renderActions={getIsAdmin() ? renderActions : undefined}
            />
          ))
        ) : (
          <Notice type="error" message="No data found" />
        )}
      </div>

      {openModal && (
        <UpdateModal
          open={openModal}
          onClose={closeModal}
          onSave={handleUpdateStatus}
          itemData={itemData}
          newTxnStatus={newTxnStatus}
          setNewTxnStatus={setNewTxnStatus}
          newTxnRemark={newTxnRemark}
          setNewTxnRemark={setNewTxnRemark}
          amount={amount}
          setAmount={setAmount}
          txnReferenceNumber={txnReferenceNumber}
          setTxnReferenceNumber={setTxnReferenceNumber}
        />
      )}
      {showReasonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Enter Reason to View Phone Number
            </h2>

            <Formik
              initialValues={{ reason: '' }}
              validationSchema={Yup.object({
                reason: Yup.string()
                  .required('Reason is required')
                  .min(5, 'Reason must be at least 5 characters'),
              })}
              onSubmit={async (values) => {
                console.log('Reason:', values.reason);
                await dispatch(
                  PhoneRequest({
                    reason: values.reason,
                    userDetails: {
                      lead_id: data?.data?.lead?.id || data?.data?.id,
                    },
                  }),
                );
                setPhoneRequestStatus(true);
                setShowReasonModal(false);
              }}
            >
              {() => (
                <Form>
                  <TextInput
                    label="Reason"
                    name="reason"
                    placeholder="Enter reason"
                    type="text"
                  />

                  <div className="flex justify-end mt-4 gap-2">
                    <button
                      type="button"
                      className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                      onClick={() => setShowReasonModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Submit
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadDetails;
