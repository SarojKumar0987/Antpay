import React, { useEffect, useState } from 'react';
import { IoIosCloseCircle } from 'react-icons/io';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import SelectInput from '../../custom/SelectInput';
import { AppDispatch, RootState } from '../../store/storeRout';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import CustomFieldManager, {
  CustomField,
} from '../../custom/CustomFieldManager';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import {
  clearLeadData,
  leadGetById,
} from '../../store/slices/leadGetByIdSlice';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

interface ApplyAnotherCatProps {
  closeModal: () => void;
  id?: any; // Optional lead ID prop
}

const ApplyAnotherCat: React.FC<ApplyAnotherCatProps> = ({
  closeModal,
  id,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [selectedSubCategoryObject, setSelectedSubCategoryObject] =
    useState<any>(null);

  const { productCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productCategories,
  );

  const { productSubCategoriesDetails } = useSelector(
    (
      state: RootState,
    ): {
      productSubCategoriesDetails: any;
      loading: boolean;
      error: string | null;
    } => state.productSubCategories,
  );

  const {
    data: leadData,
    // loading: leadLoading,
    // error: leadError,
  } = useSelector((state: RootState) => state.leadGetByIdDetails);

  useEffect(() => {
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    return () => {
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
    };
  }, [dispatch]);

  useEffect(() => {
    const leadId = id;
    if (leadId) {
      dispatch(leadGetById(leadId));
    }

    return () => {
      dispatch(clearLeadData());
    };
  }, [id]);

  const productCategories = Array.isArray(productCategoriesDetails)
    ? productCategoriesDetails.map((item: any) => item.product_category)
    : [];

  const initialValues = {
    category: '',
    subCategory: '',
  };

  const validationSchema = Yup.object().shape({
    category: Yup.string().required('Category is required'),
    subCategory: Yup.string().required('Sub Category is required'),
  });

  const getCategoryIdFromLabel = (label: any) => {
    const found = productCategoriesDetails?.find(
      (item: any) => item.product_category === label,
    );
    return found ? found.id : '';
  };

  const getSubCategoryIdFromLabel = (label: any) => {
    const found = productSubCategoriesDetails?.find(
      (item: any) => item.sub_category === label,
    );
    return found ? found.id : '';
  };

  const handleSubmit = async (values: any) => {
    const categoryId = getCategoryIdFromLabel(values?.category);
    const subCategoryId = getSubCategoryIdFromLabel(values?.subCategory);
    try {
      const payload: any = {
        ...(id ? { lead_id: id } : {}),
        phone: leadData?.phone,
        product_category_id: categoryId,
        product_sub_category_id: subCategoryId,
        email: leadData?.email,
        name: leadData?.name,
        pan_no: leadData?.pan_no,
        company_name: leadData?.company_name || 'N/A',
        address: leadData?.address,
        pin_code: leadData?.pin_code,
        employment_status: leadData?.employment_status,
        monthly_income: Number(leadData?.monthly_income) || 0,
        city: leadData?.city,
        state: leadData?.state,
      };
      if (customFields && customFields.length > 0) {
        payload.lead_fields = {};

        customFields.forEach(({ label, typeOfField }) => {
          if (label && typeOfField) {
            payload.lead_fields[label] = typeOfField;
          }
        });
      }
      // Simulate API call
      const response = await authApi.post(
        `${siteConfig.USER_LEAD_STORE}`,
        payload,
      );

      if (response.status === 200 || response.status === 201) {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: "Another category applied successfully",
          showConfirmButton: true,
          timer: 1500,
        });
        navigate(`/services/apply/${response?.data?.data?.lead_id}`, {
            state: { data: selectedSubCategoryObject },
        })
      }
      closeModal();
    } catch (error) {
      console.error('Error submitting payout request:', error);
      toast.error('Something went wrong. Please try again later.');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={closeModal}
    >
      <div
        className="bg-white dark:bg-boxdark border border-gray-300 dark:border-gray-600 rounded-2xl shadow-2xl w-[95%] sm:w-[80%] md:max-w-[700px] p-5 sm:p-6 md:p-8 relative animate-fade-in transition-all max-h-[70vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <IoIosCloseCircle
          className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
          size={26}
          onClick={closeModal}
        />

        <h2 className="text-xl md:text-2xl font-semibold text-center text-gray-800 dark:text-white mb-5">
          Apply Another Category
        </h2>

        <Formik
          initialValues={initialValues}
          //   validate={validate}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue, errors }) => {
            const selectedCategoryWiseSubCategory = Array.isArray(
              productSubCategoriesDetails,
            )
              ? productSubCategoriesDetails.filter(
                  (item: any) =>
                    item?.parent_category_name === values?.category,
                )
              : [];

            const productSubCategories = Array.isArray(
              selectedCategoryWiseSubCategory,
            )
              ? selectedCategoryWiseSubCategory.map(
                  (item: any) => item.sub_category,
                )
              : [];

            useEffect(() => {
              // Reset subCategory if it doesn't match the new category
              const subCatExists = selectedCategoryWiseSubCategory.some(
                (item: any) => item.sub_category === values.subCategory,
              );
              if (!subCatExists && values.subCategory) {
                setFieldValue('subCategory', '');
              }
            }, [values.category]);

            useEffect(() => {
              if (values.subCategory) {
                const selectedObj = selectedCategoryWiseSubCategory.find(
                  (item: any) => item.sub_category === values.subCategory,
                );
                if (selectedObj) {
                  setSelectedSubCategoryObject(selectedObj);
                }
              } else {
                setSelectedSubCategoryObject(null);
              }
            }, [values.subCategory]);
            return (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SelectInput
                    label="Category"
                    name="category"
                    options={productCategories}
                  />
                  <SelectInput
                    label="Sub Category"
                    name="subCategory"
                    options={productSubCategories}
                  />
                </div>
                <>
                  <CustomFieldManager
                    customFields={customFields}
                    setCustomFields={setCustomFields}
                  />
                </>

                <div className="flex justify-between gap-3 pt-2">
                  <button
                    type="button"
                    className="w-1/2 py-2 rounded text-sm text-gray-700 dark:text-white border border-gray-300 dark:border-strokedark hover:bg-gray-100 dark:hover:bg-[#1f1f1f]"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2 rounded text-sm text-white bg-green-500 hover:bg-green-600"
                  >
                    Submit
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default ApplyAnotherCat;
