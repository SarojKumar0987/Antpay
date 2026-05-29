import React, { useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  AiFillCopy,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from 'react-icons/ai';
import SelectInput from './SelectInput';
import TextInput from './TextInput';
import { authApi } from '../pages/Authentication/api';
import siteConfig from '../util/siteConfig';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

type BankCardFormValues = {
  selectedCard: string;
  [key: string]: string | number;
};

type BankCardFormProps = {
  cardServices?: any;
  selectedCard: any;
  initialValues: BankCardFormValues;
  handleRegister: (values: BankCardFormValues) => void;
  userProductUrlsData?: any[];
};

const BankCardForm: React.FC<BankCardFormProps> = ({
  cardServices,
  selectedCard,
  initialValues,
  handleRegister,
  userProductUrlsData,
}) => {
  const { id } = useParams<{ id: string }>();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const cardOptions = cardServices?.map((item: any) => item.product_name) || [];

  const validationSchema = Yup.object({
    selectedCard: Yup.string().required('Please select a card'),
  });

  const handleCopy = (text: string) => navigator.clipboard.writeText(text);

  const handleSubmit = async (values: BankCardFormValues) => {
    try {
      const selected = cardServices?.find(
        (item: any) => item.product_name === values.selectedCard,
      );
      const portalData =
        userProductUrlsData?.find(
          (item: any) => item.product_id === selected?.id,
        ) || null;

      const fields =
        selected?.application_format === 'url' && portalData
          ? {
              username: portalData.portal_username,
              password: portalData.portal_password,
              url: portalData.portal_url,
            }
          : selected?.custom_fields
          ? JSON.parse(selected.custom_fields)
          : {};

      const payload = {
        ...Object.keys(fields).reduce((acc: any, field: any) => {
          const fieldName = field.trim().toLowerCase().replace(/\s+/g, '');
          if (values[fieldName] !== undefined) acc[field] = values[fieldName];
          return acc;
        }, {}),
      };

      const obj = JSON.stringify(payload);

      const payloadData = {
        lead_id: id,
        product_id: selected?.id,
        additional_data: obj,
        transaction_status: '1',
        transaction_remark: 'Application initiated',
      };

      const response = await authApi.post(
        `${siteConfig.USER_LEAD_ADDITIONAL}`,
        payloadData,
      );

      if (response?.status === 200 || response?.status === 201) {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: response?.data?.message,
          showConfirmButton: true,
          timer: 1500,
        });
        return response.data;
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleFormSubmit = async (values: BankCardFormValues, { resetForm }: { resetForm: () => void }) => {
    const selected = cardServices?.find(
      (item: any) => item.product_name === values.selectedCard,
    );

    if (!selected) {
      toast.error('Selected card not found.');
      return;
    }

    if (selected.application_format === 'url') {
      await handleSubmit(values);   // Save the API transaction first
      handleRegister(values); // Open portal
    } else {
      await handleSubmit(values); // Submit to API
      resetForm();
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleFormSubmit}
    >
      {({ values, setFieldValue }) => {
        React.useEffect(() => {
          if (selectedCard?.product_name) {
            setFieldValue('selectedCard', selectedCard.product_name);
          }
        }, [selectedCard, setFieldValue]);

        const selected = cardServices?.find(
          (item: any) => item.product_name === values.selectedCard,
        );

        const portalData =
          userProductUrlsData?.find(
            (item: any) => item.product_id === selected?.id,
          ) || null;

        const fields =
          selected?.application_format === 'url' && portalData
            ? {
                username: portalData.portal_username,
                password: portalData.portal_password,
                url: portalData.portal_url,
              }
            : selected?.custom_fields
            ? JSON.parse(selected.custom_fields)
            : {};

        return (
          <Form className="mt-10 w-full mx-auto px-4 sm:px-6">
            <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-lg space-y-6">
              <SelectInput
                label="Services or Product"
                name="selectedCard"
                options={cardOptions}
              />
              {selected?.application_format === 'url' ? (
                <>
                  {(['url', 'username', 'password'] as const)
                    .filter((key) => fields[key])
                    .map((key) => (
                      <div
                        key={key}
                        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2"
                      >
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                          {key === 'username'
                            ? 'User ID'
                            : key === 'url'
                            ? 'Login URL'
                            : 'Password'}
                        </label>
                        <div className="flex items-center gap-2 break-all">
                          <span className="text-sm">
                            {key === 'password' && !passwordVisible
                              ? '********************'
                              : fields[key]}
                          </span>
                          {key === 'password' && (
                            <button
                              type="button"
                              onClick={() => setPasswordVisible((v) => !v)}
                            >
                              {passwordVisible ? (
                                <AiOutlineEyeInvisible className="w-5 h-5 text-blue-600 hover:text-blue-800" />
                              ) : (
                                <AiOutlineEye className="w-5 h-5 text-blue-600 hover:text-blue-800" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(fields[key])}
                          >
                            <AiFillCopy className="w-5 h-5 text-blue-600 hover:text-blue-800" />
                          </button>
                        </div>
                      </div>
                    ))}

                  <button
                    type="submit"
                    className="w-full bg-blue-700 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition-all shadow-md"
                  >
                    Open Portal
                  </button>
                </>
              ) : (
                <>
                  {Object.entries(fields)
                    .reduce((rows: any, [label, type], i) => {
                      if (i % 2 === 0) rows.push([]);
                      const inputType =
                        (type as 'number' | 'text' | 'email' | 'password') ||
                        'text';
                      rows[rows.length - 1].push(
                        <div key={label} className="w-full sm:w-1/2">
                          <TextInput
                            label={label.replace(/\b\w/g, (c) =>
                              c.toUpperCase(),
                            )}
                            name={label
                              .trim()
                              .toLowerCase()
                              .replace(/\s+/g, '')}
                            placeholder={`Enter your ${label.trim()}`}
                            type={inputType}
                          />
                        </div>,
                      );
                      return rows;
                    }, [])
                    .map((row: any, i: any) => (
                      <div
                        key={i}
                        className="flex flex-col gap-5.5 sm:flex-row mb-5.5"
                      >
                        {row}
                      </div>
                    ))}
                  <button
                    type="submit"
                    className="w-full bg-blue-700 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition-all shadow-md"
                  >
                    Submit
                  </button>
                </>
              )}
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default BankCardForm;
