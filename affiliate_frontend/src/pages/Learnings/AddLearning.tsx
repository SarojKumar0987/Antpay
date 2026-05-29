import React from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import { IoArrowBack } from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../custom/Button';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import SelectInput from '../../custom/SelectInput';
import TextInput from '../../custom/TextInput';
import FileUploadInput from '../../custom/FileUploadInput';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import { postLMS } from '../../store/slices/Admin/Learnings/postLearning';
import Swal from 'sweetalert2';
import {
  clearLearningByIdData,
  getLearningById,
} from '../../store/slices/Admin/Learnings/getLearningById';
import { updateLearningById } from '../../store/slices/Admin/Learnings/updateLearning';
import toast from 'react-hot-toast';
import { deleteLMSLearning } from '../../store/slices/Admin/Learnings/deleteLMSLearning';
import Loader from '../../custom';

const AddLearning: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const submitButtonRef = React.useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = React.useState(false);
  const [loading, setLoading] = React.useState<Boolean>(false);

  const { productCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productCategories,
  );

  const { data: learningDetails } = useSelector(
    (state: RootState) => state.getLearningById,
  );

  React.useEffect(() => {
    dispatch(getProductCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
    };
  }, [dispatch]);

  React.useEffect(() => {
    if (id) {
      dispatch(getLearningById(id));
      return () => {
        dispatch(clearLearningByIdData());
      };
    }
  }, [dispatch, id]);

  console.log('learning by id details', learningDetails);

  const productCategories = Array.isArray(productCategoriesDetails)
    ? productCategoriesDetails.map((item: any) => item.product_category)
    : [];

  const initialValues = {
    productCategoryId: learningDetails
      ? learningDetails.product_category_id
      : null,
    productCategory: learningDetails
      ? learningDetails.product_category_name
      : '',
    duration: learningDetails ? learningDetails.duration : '',
    title: learningDetails ? learningDetails.title : '',
    uploadFile:
      learningDetails && !learningDetails.file.endsWith('.pdf')
        ? learningDetails.file
        : '',
    pdf:
      learningDetails && learningDetails.file.endsWith('.pdf')
        ? learningDetails.file
        : '',
    status: learningDetails ? learningDetails.status : '',
    documentType: learningDetails
      ? learningDetails.file.endsWith('.pdf')
        ? 'PDF'
        : 'Video'
      : 'Video',
  };

  const FILE_SIZE = 20 * 1024 * 1024; // 20 MB
  const SUPPORTED_FORMATS: Record<string, string[]> = {
    PDF: ['application/pdf'],
    Video: ['video/mp4', 'video/mkv', 'video/quicktime'],
  };

  const fileSchema = (type: 'PDF' | 'Video') =>
    Yup.mixed()
      .required(`${type} file is required`)
      .test('fileSize', 'File too large', (value: any) =>
        value?.size ? value.size <= FILE_SIZE : true,
      )
      .test('fileFormat', 'Unsupported Format', (value: any) =>
        value?.type ? SUPPORTED_FORMATS[type].includes(value.type) : true,
      );

  const validationSchema = Yup.object().shape({
    productCategory: Yup.string().required('Product Category is required'),
    title: Yup.string().required('Title is required'),
    documentType: Yup.string().required('Document Type is required'),
    status: Yup.string().required('Status is required'),

    uploadFile: Yup.mixed().when(
      'documentType',
      (documentType: any, schema) => {
        return documentType === 'Video'
          ? fileSchema('Video')
          : schema.notRequired();
      },
    ),

    pdf: Yup.mixed().when('documentType', (documentType: any, schema) => {
      return documentType === 'PDF' ? fileSchema('PDF') : schema.notRequired();
    }),
  });

  const handleDelete = (id: string) => {
    dispatch(deleteLMSLearning(id))
      .unwrap()
      .then((message: any) => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: message,
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/learning/all-learning');
      })
      .catch((error: any) => {
        toast.error(error || 'Something went wrong!');
      });
  };

  const handleSubmit = async (values: any) => {
    try {
      if (!values.uploadFile && !values.pdf && !id) {
        Swal.fire({
          icon: 'warning',
          title: 'Missing file',
          text: 'Please upload a file before submitting.',
        });
        return;
      }

      setLoading(true);

      const formData: any = {
        product_category_id: values.productCategoryId,
        duration: values.duration || '00:00:00',
        title: values.title,
        status: values.status?.toLowerCase(),
      };

      // Only include file if it's a new upload or updating with a new one
      if (values.uploadFile) {
        formData.file = values.uploadFile;
      }

      if (values.pdf) {
        formData.file = values.pdf;
      }

      if (id) {
        await dispatch(updateLearningById({ ...formData, id }));

        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Learning updated successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/learning/all-learning');
      } else {
        await dispatch(postLMS(formData));
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Learning added successfully',
          showConfirmButton: true,
          timer: 1500,
        });
        navigate('/learning/all-learning');
      }
    } catch (err: any) {
      console.error('Submit error:', err);
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: err || 'Something went wrong!',
      });
    } finally {
      setLoading(false);
    }
  };



  return (
    <>
      {loading && (
        <div className="z-50 backdrop-blur-sm">
          <Loader />
        </div>
      )}
      <Breadcrumb pageName="Add Learning" />
      <div className="flex justify-end">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate('/learning/all-learning')}
        />
      </div>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          console.log('File duration:', values.duration);
          handleSubmit(values);
        }}
        enableReinitialize
      >
        {({ values, setFieldValue }) => {
          React.useEffect(() => {
            const selectedCategory = Array.isArray(productCategoriesDetails)
              ? productCategoriesDetails.find(
                  (item: any) =>
                    item.product_category === values.productCategory,
                )
              : null;

            if (selectedCategory) {
              setFieldValue('productCategoryId', selectedCategory.id);
            }
          }, [values.productCategory, productCategoriesDetails, setFieldValue]);
          return (
            <Form>
              <section className="p-4 md:p-8 bg-gray-50 dark:bg-gray-900 relative">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Product Category"
                    name="productCategory"
                    options={productCategories}
                  />
                  <TextInput
                    label="Title"
                    name="title"
                    placeholder="Enter title"
                    format="custom"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                  <SelectInput
                    label="Status"
                    name="status"
                    options={['Active', 'Inactive']}
                  />
                  <SelectInput
                    label="Document Type"
                    name="documentType"
                    options={['PDF', 'Video']}
                  />
                </div>
                <div className="grid gap-3 sm:gap-6 grid-center">
                  {values.documentType === 'Video' ? (
                    <FileUploadInput label="Upload File" name="uploadFile" />
                  ) : (
                    <FileUploadInput label="Upload File" name="pdf" />
                  )}
                </div>
                {id ? (
                  <>
                    <div className="mt-6 mb-5 flex flex-col sm:flex-row sm:justify-between gap-3">
                      <button
                        type="button"
                        className="w-full sm:w-auto px-6 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50"
                        onClick={() => {
                          handleDelete(id);
                        }}
                      >
                        Delete
                      </button>

                      <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                        <button
                          type="button"
                          className="w-full sm:w-auto px-6 py-3 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100"
                          onClick={() => navigate('/learning/all-learning')}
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
                  </>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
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
          );
        }}
      </Formik>
    </>
  );
};

export default AddLearning;
