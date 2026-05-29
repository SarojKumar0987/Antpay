import React, { useState } from 'react';
import dataJSON from '../../public/data.json';

interface ModalProps {
  closeModal: () => void;
  onSubmit: (data: any) => void;
  defaultValue: any;
}

export const Modal: React.FC<ModalProps> = ({
  closeModal,
  onSubmit,
  defaultValue,
}) => {
  const fields = Object.keys(Object.values(dataJSON)[0]).filter(
    (item) => !item.startsWith('delta_'),
  );
  const [formState, setFormState] = useState(
    defaultValue || {
      id: '',
      para: 'price',
      criterion: '0',
      value: '',
      type: '0',
    },
  );
  const [errors, setErrors] = useState<string[]>([]);

  const validateForm = () => {
    const newErrors = [];
    if (!formState.id) newErrors.push('Bond ID');
    if (!formState.value) newErrors.push('value');
    if (
      formState.id &&
      !(Object.keys(dataJSON).includes(formState.id) || formState.id === 'ALL')
    ) {
      newErrors.push('INVALID_ID_' + formState.id);
    }
    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    const updatedState = { ...formState, [name]: value };

    if (
      name === 'para' &&
      value === 'rating' &&
      formState.criterion > 1 &&
      formState.criterion < 4
    ) {
      updatedState.criterion = '0';
    }

    setFormState(updatedState);
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!validateForm()) return;
    onSubmit(formState);
    closeModal();
  };

  const renderErrors = () => {
    const invalidId = errors.find((e) => e.startsWith('INVALID_ID_'));
    const otherErrors = errors.filter((e) => !e.startsWith('INVALID_ID_'));

    return (
      <>
        {invalidId && (
          <div className="error">
            {invalidId.replace('INVALID_ID_', '')} is not a valid bond
          </div>
        )}
        {otherErrors.length > 0 && (
          <div className="error">Please input {otherErrors.join(', ')}</div>
        )}
      </>
    );
  };

  const criterionOptions = [
    { value: '0', label: 'goes down by' },
    { value: '1', label: 'goes up by' },
    ...(formState.para !== 'rating'
      ? [
          { value: '2', label: 'is smaller than' },
          { value: '3', label: 'is greater than' },
        ]
      : []),
    { value: '4', label: 'is equal to' },
  ];

  const alertColors = ['bg-[#04b20c]', 'bg-[#eab90f]', 'bg-[#e13f32]'];
  const alertLabels = ['Info', 'Warning', 'Alert'];

  return (
    <div
      className="modal-container fixed z-50 flex top-25 bottom-5"
      onClick={(e) => {
        if ((e.target as HTMLElement).className === 'modal-container')
          closeModal();
      }}
    >
      <div className="modal rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark overflow-auto">
        <div className="border-b border-stroke py-4 px-7 dark:border-strokedark">
          <div className="w-full flex justify-end">
            <strong className="text-xl cursor-pointer" onClick={closeModal}>
              &times;
            </strong>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-5">
            <div className="form-group col-span-3">
              <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                Bond ID
              </label>
              <input
                className="w-full rounded border border-stroke bg-gray py-3 px-3 dark:border-strokedark dark:bg-meta-4 dark:text-white"
                name="id"
                value={formState.id}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                Parameter
              </label>
              <div className="relative w-full">
                <span className="block rounded border bg-gray py-1.5 px-2.5 text-sm font-medium dark:bg-white/30">
                  {formState.para}
                </span>
                <select
                  className="absolute top-0 left-0 w-full h-full opacity-0"
                  name="para"
                  value={formState.para}
                  onChange={handleChange}
                >
                  {fields.map((item, idx) => (
                    <option key={idx} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                Criterion
              </label>
              <div className="relative w-full">
                <span className="block rounded border bg-gray py-1.5 px-2.5 text-sm font-medium dark:bg-white/30">
                  {
                    criterionOptions.find(
                      (opt) => opt.value === formState.criterion,
                    )?.label
                  }
                </span>
                <select
                  className="absolute top-0 left-0 w-full h-full opacity-0"
                  name="criterion"
                  value={formState.criterion}
                  onChange={handleChange}
                >
                  {criterionOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                Value
              </label>
              <input
                className="w-full rounded border border-stroke bg-gray py-3 px-3 dark:border-strokedark dark:bg-meta-4 dark:text-white"
                name="value"
                value={formState.value}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                Alert Type
              </label>
              <div className="relative w-full">
                <span
                  className={`${
                    alertColors[formState.type]
                  } text-white py-1.5 px-2.5 rounded text-sm`}
                >
                  {alertLabels[formState.type]}
                </span>
                <select
                  className="absolute top-0 left-0 w-full h-full opacity-0"
                  name="type"
                  value={formState.type}
                  onChange={handleChange}
                >
                  {alertLabels.map((label, idx) => (
                    <option key={idx} value={idx}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="col-span-3 mt-2">{renderErrors()}</div>

            <div className="col-span-3">
              <button
                className="btn rounded bg-primary py-2 px-6 font-medium text-gray hover:shadow-1"
                type="submit"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
