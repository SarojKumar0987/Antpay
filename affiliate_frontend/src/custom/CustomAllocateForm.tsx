import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import TextInput from './TextInput';

interface CustomAllocateFormProps {
  product: any;
  onDataChange: (productId: string, data: any) => void;
}

const CustomAllocateForm: React.FC<CustomAllocateFormProps> = ({
  product,
  onDataChange,
}) => {
  const customFields = React.useMemo(() => {
    try {
      return product?.custom_fields ? JSON.parse(product.custom_fields) : {};
    } catch (error) {
      console.error('Invalid JSON in custom_fields', error);
      return {};
    }
  }, [product]);

  const initialValues = {
    url: customFields?.url || '',
    username: customFields.username || '',
    password: customFields.password || '',
  };

  const validationSchema = Yup.object({
    url: Yup.string().url('Invalid URL').required('Required'),
    username: Yup.string().required('Required'),
    password: Yup.string().required('Required'),
  });

  const handleSubmit = (values: typeof initialValues) => {
    if (onDataChange) {
      onDataChange(product.id, {
        portal_url: values.url,
        portal_username: values.username,
        portal_password: values.password,
      });
    }
  };

  const renderUrlInput = () => (
    <TextInput label="URL" name="url" placeholder="Enter URL" format="url" />
  );

  const renderUserNameInput = () => (
    <TextInput
      label="User Name"
      name="username"
      placeholder="Enter Username"
      format="alphanumeric"
    />
  );

  const renderPasswordInput = () => (
    <TextInput
      label="Password"
      name="password"
      type="password"
      placeholder="Enter Password"
      format="alphanumeric"
    />
  );

  return (
    <Formik
      initialValues={initialValues}
      //   validationSchema={validationSchema}
      enableReinitialize={true}
      onSubmit={handleSubmit}
    >
      {({ values, setFieldValue }) => {
        React.useEffect(() => {
          onDataChange(product.id, {
            portal_url: values.url,
            portal_username: values.username,
            portal_password: values.password,
          });
        }, [values, product.id]);
        return (
          <Form>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full border border-gray-200 dark:border-gray-700">
                <tbody>
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center font-semibold text-lg py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      {product?.product_name}
                    </td>
                  </tr>
                  <tr className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                    {product.application_format === 'url' ? (
                      <>
                        <td className="px-4 py-2">{renderUrlInput()}</td>
                        <td className="px-4 py-2">{renderUserNameInput()}</td>
                        <td className="px-4 py-2">{renderPasswordInput()}</td>
                      </>
                    ) : (
                      <>
                        <h2 className="px-4 py-2 text-center text-lg font-semibold">
                          This service is pre-assigned by the system.
                        </h2>
                      </>
                    )}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4 mt-4">
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800">
                <div className="mb-4 text-center">
                  <div className="text-lg font-medium text-gray-900 dark:text-white">
                    {product?.product_name}
                  </div>
                </div>

                {renderUrlInput()}
                {renderUserNameInput()}
                {renderPasswordInput()}
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default CustomAllocateForm;
