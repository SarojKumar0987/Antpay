import React, { useEffect, useRef, useState } from 'react';
import { IoArrowBack } from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { AppDispatch, RootState } from '../../../store/storeRout';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import Button from '../../../custom/Button';
import TextInput from '../../../custom/TextInput';
import SelectInput from '../../../custom/SelectInput';
import { postTicketPriority } from '../../../store/slices/Admin/AdminTicketPriority/postTicketPriority';
import { updateTicketPriority } from '../../../store/slices/Admin/AdminTicketPriority/updateTicketPriority';
import { deleteTicketPriority } from '../../../store/slices/Admin/AdminTicketPriority/deleteTicketPriority';
import { clearTicketPriorityById, getTicketPriorityById } from '../../../store/slices/Admin/AdminTicketPriority/getTicketPriorityById';

// TODO: import redux slices once created
// import { clearTicketPriorityById, getTicketPriorityById } from '../../../store/slices/Admin/TicketPriority/getTicketPriorityById';
// import { deleteTicketPriority } from '../../../store/slices/Admin/TicketPriority/deleteTicketPriority';
// import { updateTicketPriority } from '../../../store/slices/Admin/TicketPriority/updateTicketPriority';
// import { postTicketPriority } from '../../../store/slices/Admin/TicketPriority/postTicketPriority';

const AddTicketPriority: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const submitButtonRef = useRef<HTMLInputElement | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const { ticketPriority: ticketPriorityDetails } = useSelector(
    (state: RootState) => state.getTicketPriorityById || {}
  );

  useEffect(() => {
    if (id) {
      setIsEditing(true);
      dispatch(getTicketPriorityById(id));
      return () => {
        dispatch(clearTicketPriorityById());
      };
    }
  }, [dispatch, id]);

  const initialValues = {
    message: ticketPriorityDetails ? ticketPriorityDetails.message : '',
    priority: ticketPriorityDetails ? ticketPriorityDetails.priority === 'low' ? 'Low' : ticketPriorityDetails.priority === 'medium' ? 'Medium' : 'High' : '',
    active: ticketPriorityDetails ? (ticketPriorityDetails.active ? 'Active' : 'Inactive') : '',
  };

  const validationSchema = Yup.object().shape({
    message: Yup.string().required('Message is required'),
    priority: Yup.string().required('Priority is required'),
    active: Yup.string().required('Status is required'),
  });

  const handleDelete = (id: string) => {
    dispatch(deleteTicketPriority(id))
      .unwrap()
      .then(() => {
    Swal.fire({
      position: 'center',
      icon: 'success',
      title: 'Ticket Priority deleted successfully',
      showConfirmButton: true,
      timer: 1500,
    });
    navigate('/support/ticket-priority');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        message: values.message,
        priority: values.priority.toLowerCase(),
        active: values.active === 'Active' ? true : false,
      };

      if (id) {
        await dispatch(updateTicketPriority({ ...payload, id })).unwrap();
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Ticket Priority updated successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        navigate(`/support/ticket-priority-update/${id}`);
      } else {
       const res: any = await dispatch(postTicketPriority(payload)).unwrap();
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Ticket Priority added successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        console.log("response:", res);
        if (res?.id) {
          navigate(`/support/ticket-priority`);
        }
      }
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: err || 'Something went wrong!',
      });
    }
  };

  return (
    <>
      <Breadcrumb pageName={id ? 'Edit Ticket Priority' : 'Add Ticket Priority'} />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/support/ticket-priority')}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {() => (
          <Form>
            <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                <TextInput
                  label="Message"
                  name="message"
                  placeholder="Enter message"
                  format="custom"
                />
                <SelectInput
                  label="Priority"
                  name="priority"
                  options={['Low', 'Medium', 'High']}
                />
                <SelectInput
                  label="Status"
                  name="active"
                  options={['Active', 'Inactive']}
                />
              </div>

              {id ? (
                <div className="mt-6 mb-5 flex flex-col sm:flex-row sm:justify-between gap-3">
                  <button
                    type="button"
                    className="w-full sm:w-auto px-6 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50"
                    onClick={() => handleDelete(id)}
                  >
                    Delete
                  </button>

                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <button
                      type="button"
                      className="w-full sm:w-auto px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                      onClick={() => navigate('/support/ticket-priority')}
                    >
                      Cancel
                    </button>
                    <input
                      ref={submitButtonRef}
                      type="submit"
                      value="Update"
                      className="w-full sm:w-auto px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 cursor-pointer"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-6">
                  <input
                    ref={submitButtonRef}
                    type="submit"
                    value="Save"
                    className="w-full sm:w-auto px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 cursor-pointer"
                  />
                  <button
                    type="reset"
                    className="w-full sm:w-auto px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                  >
                    Reset
                  </button>
                </div>
              )}
            </section>
          </Form>
        )}
      </Formik>
    </>
  );
};

export default AddTicketPriority;
