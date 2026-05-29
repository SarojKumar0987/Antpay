import React, { useState } from 'react';
import { IoIosCloseCircle } from 'react-icons/io';
import { Formik, Form } from 'formik';
import toast from 'react-hot-toast';
import FileUploadInput from './FileUploadInput';
import { uploadUsersCsv } from '../store/slices/Admin/UploadCsvSlice/UploadUsersCsv';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/storeRout';
import { authApi } from '../pages/Authentication/api';
import { Loader } from 'lucide-react';
import de from 'date-fns/esm/locale/de/index.js';
import Swal from 'sweetalert2';

interface CustomUploadCsvProps {
  closeModal: () => void;
  handleUploadCsv: () => void;
}

const CustomUploadCsv: React.FC<CustomUploadCsvProps> = ({
  closeModal,
  handleUploadCsv,
}) => {
  const initialValues = {
    csvFile: null,
  };

  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: any) => {
    if (values.csvFile) {
      setLoading(true);
      try {
        const formData = new FormData();
        formData.append('file', values.csvFile);

        const response = await authApi.post(
          `/api/admin/user-bulk-upload`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          },
        );
        if (response.status === 200 || response.status === 201) {
          // toast.success(response.data.message || 'File uploaded successfully!');
          Swal.fire({
            position: 'center',
            icon: 'success',
            title: response.data.message,
            showConfirmButton: true,
            timer: 1500,
          });
          handleUploadCsv();
          closeModal();
        } else {
          toast.error(response.data.message || 'Upload failed');
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    } else {
      toast.error('Please select a file before submitting.');
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={closeModal}
    >
      <div
        className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[90%] sm:w-[80%] md:w-[500px] p-5 sm:p-6 md:p-8 relative animate-fade-in transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <IoIosCloseCircle
          className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
          size={26}
          onClick={closeModal}
        />

        <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-5">
          Upload User
        </h2>

        <Formik initialValues={initialValues} onSubmit={handleSubmit}>
          {({ setFieldValue }) => (
            <Form className="space-y-4">
              <FileUploadInput name="csvFile" label=" Upload User CSV" />

              <div className="flex justify-between gap-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-1/2 py-2.5 rounded-md text-gray-700 dark:text-white font-medium text-base transition duration-300 border border-gray-300 dark:border-strokedark hover:bg-gray-100 dark:hover:bg-[#1f1f1f]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-md text-white font-medium text-base transition duration-300 bg-green-500 hover:bg-green-600"
                >
                  Upload
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CustomUploadCsv;
