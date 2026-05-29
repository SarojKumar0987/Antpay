import React, { useEffect, useRef, useState } from 'react';
import { IoArrowBack } from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import { AppDispatch, RootState } from '../../../store/storeRout';
import { clearMarqueeById, getMarqueeById } from '../../../store/slices/Admin/MarqueeApis/getMarqueeById';
import { deleteMarquee } from '../../../store/slices/Admin/MarqueeApis/deleteMarquee';
import { updateMarquee } from '../../../store/slices/Admin/MarqueeApis/updateMarquee';
import { postMarquee } from '../../../store/slices/Admin/MarqueeApis/postMarquee';
import Breadcrumb from '../../../components/Breadcrumbs/Breadcrumb';
import Button from '../../../custom/Button';
import TextInput from '../../../custom/TextInput';
import SelectInput from '../../../custom/SelectInput';

const AddMarquee: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const submitButtonRef = useRef<HTMLInputElement | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const { marquee: marqueeDetails } = useSelector(
    (state: RootState) => state.getMarqueeById,
  );

  useEffect(() => {
    if (id) {
      setIsEditing(true);
      dispatch(getMarqueeById(id));
      return () => {
        dispatch(clearMarqueeById());
      };
    }
  }, [dispatch, id]);

  const initialValues = {
    message: marqueeDetails ? marqueeDetails.message : '',
    status: marqueeDetails ? (marqueeDetails.is_active ? 'Active' : 'Inactive') : 'Active',
  };

  const validationSchema = Yup.object().shape({
    message: Yup.string().required('Message is required'),
    status: Yup.string().required('Status is required'),
  });

  const handleDelete = (id: string) => {
    dispatch(deleteMarquee(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Marquee deleted successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/notification/marquee-list');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        message: values.message,
        is_active: values.status === 'Active' ? true : false,
      };

      if (id) {
        await dispatch(updateMarquee({ ...payload, id })).unwrap();
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Marquee updated successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        navigate(`/notification/marquee-update/${id}`)
      } else {
        await dispatch(postMarquee(payload)).unwrap();
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Marquee added successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        navigate(`/notification/marquee-list`);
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
      <Breadcrumb pageName={id ? 'Edit Marquee' : 'Add Marquee'} />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/notification/marquee-list')}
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
                  placeholder="Enter marquee message"
                  format="custom"
                />
                <SelectInput
                  label="Status"
                  name="status"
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
                      onClick={() => navigate('/notification/marquee-list')}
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

export default AddMarquee;
