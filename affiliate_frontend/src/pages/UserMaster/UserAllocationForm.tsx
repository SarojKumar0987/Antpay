import React, { useEffect, useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';
import { RootState, AppDispatch } from '../../store/storeRout';
import {
  clearProductCategoriesDetails,
  getProductCategoriesDetails,
} from '../../store/slices/Admin/getProductCategories';
import {
  clearProductSubCategoriesDetails,
  getProductSubCategoriesDetails,
} from '../../store/slices/Admin/getProductSubCategories';
import {
  clearProductDetails,
  getProductDetails,
} from '../../store/slices/Admin/getAllProductDetails';
import {
  clearCategoryAllocationById,
  getCategoryAllocationById,
} from '../../store/slices/Admin/getCategoryAllocationByIdSlice';
import { updateCategoryAllocation } from '../../store/slices/Admin/updateCategoryAllocationSlice';
import Loader from '../../custom';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import SelectInput from '../../custom/SelectInput';
import TextInput from '../../custom/TextInput';
import CustomSwitcher from '../../custom/CustomSwitcher';
import CustomCheckbox from '../../custom/CustomCheckbox';
import CustomAllocateForm from '../../custom/CustomAllocateForm';
import { storeProductUrls } from '../../store/slices/Admin/storeProductUrlsSlice';
import { allocateCategory } from '../../store/slices/Admin/allocateCategorySlice';
import {
  clearUserProductUrlsData,
  getUserProductUrlsByUserId,
} from '../../store/slices/Admin/userProductUrlsSlice';
import {
  clearUserMasterDetails,
  getUserMasterDetails,
} from '../../store/slices/Admin/getUserMasterDetails';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

type RootSelectorType = {
  productUrl: { success: boolean };
  userProductUrls: { data: any };
  categoryAllocationById: { allocation: any; loading: boolean };
  productCategories: { productCategoriesDetails: any; loading: boolean };
  productSubCategories: { productSubCategoriesDetails: any };
  productDetails: { productDetails: any };
};

const getUserOptions = (userMasterDetails: any, userType: any) => {
  const typeMap: any = { Buddy: 1, Bizbuddy: 2 };
  if (Array.isArray(userMasterDetails)) {
    return (
      userMasterDetails
        ?.filter((u: any) => u.buddy_type == typeMap[userType])
        .map((u: any) => ({
          label: `${u.full_name} (${u.phone})`,
          value: u.id,
        })) || []
    );
  }
};

const buildInitialValues = (
  allocation: any,
  categories: any,
  subCategories: any,
  urlsData: any,
) => {
  const values: any = {
    userType: '',
    user: '',
    remarks: allocation?.remarks || '',
  };
  categories?.forEach(
    (cat: any) =>
      (values[cat.product_category] =
        allocation?.allocated_product_categories?.includes(cat.id) || false),
  );
  urlsData?.entries?.forEach((entry: any) => {
    const subCat = subCategories?.find(
      (sub: any) => sub.id === entry.product_sub_category_id,
    );
    if (subCat) values[subCat.sub_category] = subCat.id;
  });
  if (allocation?.user_details) {
    try {
      const { buddy_type } = JSON.parse(allocation.user_details);
      values.userType = buddy_type === '1' ? 'Buddy' : 'Bizbuddy';
      values.user = allocation.user_id;
    } catch {}
  }
  return values;
};

const UserAllocationForm = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [productFormValues, setProductFormValues] = useState({});
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userTypeFromForm, setUserTypeFromForm] = useState('');
  const [userIdFromForm, setUserIdFromForm] = useState('');

  const {
    productUrl: { success },
    userProductUrls: { data: userProductUrlsData },
    // userList: { userMasterDetails= [] },
    categoryAllocationById: { allocation, loading: loadingAllocation },
    productCategories: { productCategoriesDetails, loading },
    productSubCategories: { productSubCategoriesDetails },
    productDetails: { productDetails },
  } = useSelector(
    (state: RootState): RootSelectorType => state as RootSelectorType,
  );

  const { userMasterDetails = [], error } = useSelector(
    (
      state: RootState,
    ): {
      userMasterDetails: any;
      loading: boolean;
      error: string | null;
    } => state.userMasterDetails,
  );


  useEffect(() => {
    dispatch(getUserMasterDetails());
    dispatch(getProductCategoriesDetails());
    dispatch(getProductSubCategoriesDetails());
    dispatch(getProductDetails());
    return () => {
      dispatch(clearUserMasterDetails());
      dispatch(clearProductCategoriesDetails());
      dispatch(clearProductSubCategoriesDetails());
      dispatch(clearProductDetails());
    };
  }, []);

  // useEffect(() => {
  //   const userId = id || selectedUserId;
  //   if (userId) {
  //     dispatch(getCategoryAllocationById(userId));
  //     dispatch(getUserProductUrlsByUserId(userId));
  //   }
  //   return () => {
  //     dispatch(clearCategoryAllocationById());
  //     dispatch(clearUserProductUrlsData());
  //   };
  // }, [id, selectedUserId]);

  useEffect(() => {
    if (id) {
      dispatch(getCategoryAllocationById(id));
      dispatch(getUserProductUrlsByUserId(id));

      return () => {
        dispatch(clearCategoryAllocationById());
        dispatch(clearUserProductUrlsData());
      };
    } else if (selectedUserId && userTypeFromForm) {
      if (!userTypeFromForm || !selectedUserId) return;
      const fetchData = async () => {
        const res = await dispatch(getCategoryAllocationById(selectedUserId));
        await dispatch(getUserProductUrlsByUserId(selectedUserId));

        if (
          res?.error?.message === 'Rejected' ||
          res?.payload === 'Product category allocation not found.'
        ) {
          await Swal.fire({
            position: 'center',
            icon: 'warning',
            title: 'Category allocation not found!',
            text: 'Please add allocation before proceeding.',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'custom-swal-confirm',
            },
          });
        } else {
          await Swal.fire({
            position: 'center',
            icon: 'success',
            title: 'Allocation data fetched successfully!',
            text: 'Please proceed with the allocation.',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'custom-swal-confirm',
            },
          });
        }
      };

      fetchData();

      return () => {
        dispatch(clearCategoryAllocationById());
        dispatch(clearUserProductUrlsData());
      };
    }
  }, [id, selectedUserId, userTypeFromForm]);

  const initialValues = useMemo(() => {
    if (allocation?.id) {
      return buildInitialValues(
        allocation,
        productCategoriesDetails,
        productSubCategoriesDetails,
        userProductUrlsData,
      );
    }

    return {
      userType: userTypeFromForm || '',
      user: userIdFromForm || '',
      remarks: '',
    };
  }, [
    allocation,
    productCategoriesDetails,
    productSubCategoriesDetails,
    userProductUrlsData,
    userTypeFromForm,
    userIdFromForm,
  ]);

  const validationSchema = useMemo(() => {
    const schema: any = {
      userType: Yup.string().required(),
      user: Yup.string().required(),
      remarks: Yup.string().required(),
    };
    productCategoriesDetails?.forEach(
      (cat: any) => (schema[cat.product_category] = Yup.boolean()),
    );
    // productSubCategoriesDetails?.forEach((sub: any) => {
    //   schema[sub.sub_category] = Yup.mixed().test(
    //     'is-valid-subcategory',
    //     '',
    //     (val) => val === false || val === sub.id,
    //   );
    // });
    return Yup.object().shape(schema);
  }, [productCategoriesDetails, productSubCategoriesDetails]);

  const navigateToListPage = async () => {
    navigate('/user-master/service-allocation-list');
  };

  const handleSubmit = async (values: any, isEdit: any) => {
    const selectedCategories =
      productCategoriesDetails
        ?.filter((cat: any) => values[cat.product_category])
        .map((cat: any) => cat.id) || [];
    const payload = Object.entries(productFormValues).map(([id, data]) => {
      const productId = +id;
      const product = productDetails?.find((p: any) => p.id === productId);
      return {
        product_category: product?.product_category_id,
        sub_category: product?.product_sub_category_id,
        product: productId,
        // ...data,
        ...(data as Record<string, any>),
      };
    });
    const urlPayload = { user_id: values.user, products: payload };
    try {
      if (isEdit) {
        await dispatch(
          updateCategoryAllocation({
            id: allocation?.id,
            user_id: values.user,
            allocated_product_categories: selectedCategories,
            remarks: values.remarks,
          }),
        ).unwrap();
      } else {
        await dispatch(
          allocateCategory({
            user_id: values.user,
            allocated_product_categories: selectedCategories,
            remarks: values.remarks,
          }),
        ).unwrap();
      }
      await dispatch(storeProductUrls(urlPayload)).unwrap();
      await navigateToListPage();
      // toast.success(
      //   `User allocation ${isEdit ? 'updated' : 'saved'} successfully!`,
      // );
    } catch (err: any) {
      toast.error(err || 'Something went wrong!');
    }
  };

  const allocationNotFound =
    allocation?.message === 'Product category allocation not found.';

  if ((loading || loadingAllocation) && !allocationNotFound) {
    return <Loader />;
  }

  return (
    <>
      <Breadcrumb pageName="Allocate Product Categories & URL" />
      <div className="flex justify-end px-4">
        <Button
          name="Back To List"
          icons={<IoArrowBack />}
          onClick={() => navigate(-1)}
        />
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(vals) => handleSubmit(vals, Boolean(id))}
        enableReinitialize
      >
        {({ values, setFieldValue }) => {
          useEffect(() => {
            if (id) return; // Don't set this in edit mode
            if (selectedUserId) return; // Avoid re-setting
            if (values.user) {
              setSelectedUserId(values.user);
            }
          }, [values.user]);

          useEffect(() => {
            if (values.userType && values.userType !== userTypeFromForm) {
              setUserTypeFromForm(values.userType);
            }
            if (values.user && values.user !== userIdFromForm) {
              setUserIdFromForm(values.user);
              setSelectedUserId(values.user);
            }
          }, [values.userType, values.user]);

          return (
            <Form>
              <section className="px-4 py-6 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <SelectInput
                    label="User Type"
                    name="userType"
                    options={['Buddy', 'Bizbuddy']}
                  />
                  <SelectInput
                    label="User"
                    name="user"
                    options={getUserOptions(
                      userMasterDetails?.data || [],
                      values.userType,
                    )}
                    placeholder="Select User"
                  />
                </div>

                <TextInput
                  label="Remarks"
                  name="remarks"
                  type="text"
                  placeholder="Enter remarks"
                />

                <div className="grid gap-6 mb-6">
                  {productCategoriesDetails?.map((cat: any) => {
                    const subCats = productSubCategoriesDetails?.filter(
                      (sub: any) => sub.product_category_id === cat.id,
                    );
                    return (
                      <div
                        key={cat.id}
                        className="border p-4 rounded-md bg-white dark:bg-gray-800"
                      >
                        <div className="flex justify-between mb-4">
                          <label className="font-medium text-gray-700 dark:text-white">
                            {cat.product_category}
                          </label>
                          <CustomSwitcher name={cat.product_category} />
                        </div>
                        {values[cat.product_category] &&
                          subCats?.map((sub: any) => {
                            const products = productDetails?.filter(
                              (p: any) =>
                                p.product_sub_category_id === sub.id
                                // && p.application_format === 'url',
                            );
                            if (!products?.length) return null;

                            // Find matches for this subcategory
                            const filtered = userProductUrlsData?.data
                              ?.filter(
                                (item: any) =>
                                  item.product_sub_category_id === sub.id,
                              )
                              .reverse();

                            // Ensure checkbox is auto-checked if data exists
                            const isChecked =
                              values[sub.sub_category] ?? !!filtered?.length;

                            return (
                              <div key={sub.id} className="mb-4">
                                <CustomCheckbox
                                  label={sub.sub_category}
                                  name={sub.sub_category}
                                  checked={isChecked}
                                  onChange={() =>
                                    setFieldValue(sub.sub_category, !isChecked)
                                  }
                                />
                                {isChecked &&
                                  products.map((product: any) => {
                                    const match = filtered?.find(
                                      (item: any) =>
                                        item.product_id === product.id,
                                    );
                                    const updatedProduct = {
                                      ...product,
                                      custom_fields: match
                                        ? JSON.stringify({
                                            url: match.portal_url,
                                            username: match.portal_username,
                                            password: match.portal_password,
                                          })
                                        : product.custom_fields,
                                    };
                                    return (
                                      <CustomAllocateForm
                                        key={product.id}
                                        product={updatedProduct}
                                        onDataChange={(id, data) =>
                                          setProductFormValues((prev) => ({
                                            ...prev,
                                            [id]: data,
                                          }))
                                        }
                                      />
                                    );
                                  })}
                              </div>
                            );
                          })}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-start mt-4">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-success text-white font-semibold hover:bg-opacity-90"
                  >
                    {id ? 'Update Allocation' : 'Allocate'}
                  </button>
                </div>
              </section>
            </Form>
          );
        }}
      </Formik>
    </>
  );
};

export default UserAllocationForm;
