import React, { useEffect } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

import TextInput from '../../custom/TextInput';
import SelectInput from '../../custom/SelectInput';
import FileUploadInput from '../../custom/FileUploadInput';
import Button from '../../custom/Button';
import siteConfig from '../../util/siteConfig';
import { authApi } from '../Authentication/api';
import { IoArrowBack } from 'react-icons/io5';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearTicketPriorities,
  getTicketPriorities,
} from '../../store/slices/Admin/AdminTicketPriority/getAllTicketPriority';

const SupportTicketForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const FILE_SIZE = 5 * 1024 * 1024;
  const SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'application/pdf'];

  const { priorities } = useSelector(
    (state: RootState) => state.getAllTicketPriority,
  );

  const ticketSubject = priorities?.data?.map((item) => item.message) || [];

  React.useEffect(() => {
    dispatch(getTicketPriorities());
    return () => {
      dispatch(clearTicketPriorities());
    };
  }, [dispatch]);

  const initialValues = {
    subject: '',
    description: '',
    tranjection_id: '',
    priority: '',
    attachment: null,
  };

  const validationSchema = Yup.object({
    subject: Yup.string().required('Subject is required'),
    description: Yup.string()
      .required('Description is required')
      .min(10, 'Minimum 10 characters required'),
    tranjection_id: Yup.string().required('Transaction ID is required'),
    priority: Yup.string().required('Priority is required'),
    attachment: Yup.mixed()
      .required('Attachment is required')
      .test(
        'fileSize',
        'File too large',
        (file: any) => !file || file.size <= FILE_SIZE,
      )
      .test(
        'fileFormat',
        'Unsupported format',
        (file: any) => !file || SUPPORTED_FORMATS.includes(file.type),
      ),
  });

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, val]) => {
        if (val) formData.append(key, val);
      });

      const res = await authApi.post(siteConfig.POST_SUPPORT_TICKET, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if ([200, 201].includes(res.status)) {
        Swal.fire({
          icon: 'success',
          title: 'Ticket Submitted',
          text:
            res.data.message || 'Your ticket has been submitted successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
        navigate('/support/tickets');
      } else {
        toast.error(res.data.message || 'Failed to submit ticket');
      }
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong while submitting your ticket.');
    }
  };

  return (
    <div>
      <div className="mb-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Create Support Ticket
        </h1>
        <Button
          name="Back to List"
          onClick={() => navigate(-1)}
          icons={<IoArrowBack />}
        />
      </div>

      <div className="rounded-sm border border-stroke bg-white p-6 shadow-default dark:bg-gray-900">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue, values }) => {
            useEffect(() => {
              const selected = priorities?.data.find(
                (item) => item.message === values.subject,
              );
              if (selected) {
                setFieldValue('priority', selected.priority); // auto-fill priority
              }
            }, [values.subject, priorities]);

            return (
              <Form>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SelectInput
                    label="Subject"
                    name="subject"
                    required
                    options={ticketSubject}
                  />
                  <TextInput
                    label="Transaction ID"
                    name="tranjection_id"
                    placeholder="Enter transaction ID"
                    format="alphanumeric"
                  />
                </div>

                <div className="mt-4">
                  <TextInput
                    label="Priority"
                    name="priority"
                    placeholder='Enter priority'
                    readOnly
                  />
                </div>

                <div className="mt-4">
                  <TextInput
                    label="Description"
                    name="description"
                    type="textarea"
                    placeholder="Describe your issue"
                  />
                </div>

                <div className="mt-4">
                  <FileUploadInput
                    name="attachment"
                    label="Upload Attachment (jpg, png, pdf)"
                  />
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-4">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <input
                    type="submit"
                    value="Submit Ticket"
                    className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 cursor-pointer"
                  />
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default SupportTicketForm;
