import React, { useEffect } from 'react';
import { IoIosCloseCircle } from 'react-icons/io';

const statusOptions = [
  { label: 'Pending', value: 1 },
  { label: 'In Progress', value: 2 },
  { label: 'Application Submitted', value: 3 },
  { label: 'Successfully Completed', value: 4 },
  { label: 'Rejected', value: 5 },
];

interface UpdateModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  itemData?: any;
  newTxnStatus: number | undefined;
  setNewTxnStatus: (v: number) => void;
  newTxnRemark: string;
  setNewTxnRemark: (v: string) => void;
  amount?: number;
  setAmount?: (v: number) => void;
  txnReferenceNumber?: string;
  setTxnReferenceNumber?: (v: string) => void;
}

const UpdateModal: React.FC<UpdateModalProps> = ({
  open,
  onClose,
  onSave,
  itemData,
  newTxnStatus,
  setNewTxnStatus,
  newTxnRemark,
  setNewTxnRemark,
  amount,
  setAmount,
  txnReferenceNumber,
  setTxnReferenceNumber,
}) => {
  const isCompleted = newTxnStatus === 4;

  console.log("item data", itemData);

  useEffect(() => {
    if (itemData?.transaction_status) {
      setNewTxnStatus(itemData.transaction_status);
    }
  }, [itemData]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[95%] sm:w-[80%] md:max-w-[600px] p-5 sm:p-6 md:p-8 relative max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <IoIosCloseCircle
          className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
          size={26}
          onClick={onClose}
        />

        <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-5">
          Update Transaction Status
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Transaction Status
            </label>
            <select
              className="w-full border rounded px-3 py-2 bg-white dark:bg-form-input dark:border-strokedark dark:text-white"
              value={newTxnStatus}
              onChange={(e) => setNewTxnStatus(Number(e.target.value))}
            >
              {statusOptions.map(({ label, value }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Transaction Remark
            </label>
            <textarea
              rows={3}
              className="w-full border rounded px-3 py-2 bg-white dark:bg-form-input dark:border-strokedark dark:text-white"
              value={newTxnRemark}
              onChange={(e) => setNewTxnRemark(e.target.value)}
            />
          </div>

          {isCompleted && setAmount && setTxnReferenceNumber && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Amount</label>
                <input
                  type="number"
                  className="w-full border rounded px-3 py-2 bg-white dark:bg-form-input dark:border-strokedark dark:text-white"
                  value={amount ?? ''}
                  onChange={(e) => setAmount(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Transaction Reference
                </label>
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2 bg-white dark:bg-form-input dark:border-strokedark dark:text-white"
                  value={txnReferenceNumber ?? ''}
                  onChange={(e) => setTxnReferenceNumber(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <div className="flex justify-between gap-3 pt-6">
          <button
            type="button"
            className="w-1/2 py-2 rounded text-sm text-gray-700 dark:text-white border border-gray-300 dark:border-strokedark hover:bg-gray-100 dark:hover:bg-[#1f1f1f]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="w-1/2 py-2 rounded text-sm text-white bg-blue-600 hover:bg-blue-700"
            onClick={onSave}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateModal;
