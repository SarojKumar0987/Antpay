import React from 'react';
import { IoIosCloseCircle } from 'react-icons/io';
import { Formik, Form, ErrorMessage, useFormikContext, useField } from 'formik';
import SelectInput from './SelectInput';
import siteConfig from '../util/siteConfig';
import { authApi } from '../pages/Authentication/api';
import toast from 'react-hot-toast';
import { getAllLead } from '../store/slices/getAllLead';
import { AppDispatch } from '../store/storeRout';
import { useDispatch } from 'react-redux';

interface UpdateStatusPopupProps {
  closeModal: () => void;
  leadId?: any;
  leadData?: any;
  pageSize: number;
  currentPage: number;
}

const StatusSelect = ({ label, name, options }: any) => {
  const [field] = useField(name);
  const { setFieldValue, setFieldTouched } = useFormikContext();

  return (
    <SelectInput
      label={label}
      name={name}
      value={field.value}
      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
        setFieldValue(name, e.target.value)
      }
      onBlur={() => setFieldTouched(name, true)}
      options={options}
    />
  );
};

const UpdateStatusPopup: React.FC<UpdateStatusPopupProps> = ({
  closeModal,
  leadId,
  leadData,
  currentPage,
  pageSize,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const initialValues = {
    status: '',
  };

  const statusValueMap: Record<string, number> = {
    New: 1,
    'In Process': 2,
    Submitted: 3,
    Progress: 4,
    Approved: 5,
    Rejected: 6,
  };

  const handleSubmit = async (values: { status: string }) => {
    const numericStatus = statusValueMap[values.status];
    const obj = {
      lead_id: leadId,
      application_status: numericStatus,
      application_remark: 'Approved by admin',
    };
    try {
      const responseData = await authApi.post(
        `${siteConfig.LEAD_UPDATE_STATUS_ADMIN}`,
        obj,
      );
      if (responseData.data.status) {
        closeModal();
        dispatch(getAllLead({ currentPage, pageSize }));
      } else {
        toast.error(responseData.data.message);
      }
    } catch (error) {}
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={closeModal}
    >
      <div
        className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[90%] sm:w-[80%] md:max-w-[500px] p-5 sm:p-6 md:p-8 relative animate-fade-in transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <IoIosCloseCircle
          className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
          size={26}
          onClick={closeModal}
        />

        <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-5">
          Update Application Status
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-white mb-6">
          <div>
            <p className="font-semibold text-gray-500 dark:text-gray-400">
              User Name
            </p>
            <p>{leadData?.name || 'N/A'}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-500 dark:text-gray-400">
              Phone Number
            </p>
            <p>{leadData?.phone || 'N/A'}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-500 dark:text-gray-400">
              Applied For
            </p>
            <p>{leadData?.product_sub_category_name || 'N/A'}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-500 dark:text-gray-400">
              Product Category
            </p>
            <p>{leadData?.product_category_name || 'N/A'}</p>
          </div>
        </div>

        <Formik initialValues={initialValues} onSubmit={handleSubmit}>
          <Form className="space-y-4">
            <StatusSelect
              label="Update Application Status"
              name="status"
              options={[
                'New',
                'In Process',
                'Submitted',
                'Progress',
                'Approved',
                'Rejected',
              ]}
            />

            <ErrorMessage
              name="status"
              component="div"
              className="text-red-500 text-sm"
            />

            <div className="flex justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="w-1/2 py-2.5 rounded-md text-gray-700 dark:text-white font-medium text-sm border border-gray-300 dark:border-strokedark hover:bg-gray-100 dark:hover:bg-[#1f1f1f]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 py-2.5 rounded-md text-white font-medium text-sm bg-green-500 hover:bg-green-600"
              >
                Update Status
              </button>
            </div>
          </Form>
        </Formik>
      </div>
    </div>
  );
};

export default UpdateStatusPopup;
