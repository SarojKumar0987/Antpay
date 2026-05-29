import React, { useEffect } from 'react';
import { toast } from 'react-toastify';
import { IoIosCloseCircle } from 'react-icons/io';
import { authApi } from '../pages/Authentication/api';

const statusOptions = [
  { label: 'In Process', value: 1 },
  { label: 'Successfully', value: 2 },
  { label: 'Rejected', value: 3 },
  { label: 'Pending', value: 4 },
];

const statusMap: Record<string, number> = {
  'In Process': 1,
  'Successfully': 2,
  'Rejected': 3,
  'Pending': 4,
};

interface UpdatePayoutStatusModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void; // refresh parent table/list after save
  onRefresh: () => void;
  itemData?: { id: number; status: number | string; remarks?: string };
  newPayoutStatus: number | undefined;
  setNewPayoutStatus: (v: number) => void;
  newPayoutRemark: string;
  setNewPayoutRemark: (v: string) => void;
}

const UpdatePayoutStatusModal: React.FC<UpdatePayoutStatusModalProps> = ({
  open,
  onClose,
  onSave,
  onRefresh,
  itemData,
  newPayoutStatus,
  setNewPayoutStatus,
  newPayoutRemark,
  setNewPayoutRemark,
}) => {
  // Prefill status & remark when modal opens
  useEffect(() => {
    if (open && itemData) {
      let statusValue: number = 0;

      if (typeof itemData.status === 'string') {
        statusValue = statusMap[itemData.status] || 0;
      } else if (typeof itemData.status === 'number') {
        statusValue = itemData.status;
      }

      setNewPayoutStatus(statusValue);
      setNewPayoutRemark(itemData.remarks || '');
    }
  }, [itemData, open, setNewPayoutStatus, setNewPayoutRemark]);

  const handleSave = async () => {
    if (!itemData?.id || !newPayoutStatus) return;

    try {
      const response = await authApi.put(
        `/api/admin/status-payouts/${itemData.id}`,
        {
          status: newPayoutStatus,
          remarks: newPayoutRemark,
        },
      );

      console.log('response', response);
      if (response?.status === 200 || response?.status === 201) {
        toast.success(response?.data?.message || 'Payout status updated!');
        await onSave(); // refresh parent table/list
        onRefresh();
        onClose();
      }
      // close modal
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || 'Failed to update payout status',
      );
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[95%] sm:w-[80%] md:max-w-[600px] p-6 relative max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <IoIosCloseCircle
          className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
          size={26}
          onClick={onClose}
        />

        {/* Title */}
        <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-5">
          Update Payout Status
        </h2>

        {/* Form Fields */}
        <div className="space-y-4">
          {/* Status Select */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Payout Status
            </label>
            <select
              className="w-full border rounded px-3 py-2 bg-white dark:bg-form-input dark:border-strokedark dark:text-white"
              value={newPayoutStatus}
              onChange={(e) => setNewPayoutStatus(e.target.value ? Number(e.target.value) : 0)}
            >
              {statusOptions.map(({ label, value }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-sm font-medium mb-1">Remarks</label>
            <textarea
              rows={3}
              className="w-full border rounded px-3 py-2 bg-white dark:bg-form-input dark:border-strokedark dark:text-white"
              value={newPayoutRemark}
              onChange={(e) => setNewPayoutRemark(e.target.value)}
              placeholder="Enter remarks (optional)"
            />
          </div>
        </div>

        {/* Action Buttons */}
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
            disabled={!newPayoutStatus}
            className={`w-1/2 py-2 rounded text-sm text-white ${
              newPayoutStatus
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdatePayoutStatusModal;
