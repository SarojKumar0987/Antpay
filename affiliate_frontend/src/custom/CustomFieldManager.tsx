// components/CustomFieldManager.tsx
import React, { useState } from "react";

export interface CustomField {
  label: string;
  typeOfField: string;
  name: string;
  date?: string; 
}

interface CustomFieldManagerProps {
  customFields: CustomField[];
  setCustomFields: React.Dispatch<React.SetStateAction<CustomField[]>>;
}

const CustomFieldManager: React.FC<CustomFieldManagerProps> = ({
  customFields,
  setCustomFields,
}) => {
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [typeOfField, setTypeOfField] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const handleAddOrUpdate = () => {
    if (!newFieldLabel || !typeOfField) return;

    const name = newFieldLabel.toLowerCase().replace(/\s+/g, "_");

    if (editIndex !== null) {
      const updated = [...customFields];
      updated[editIndex] = { label: newFieldLabel, typeOfField, name };
      setCustomFields(updated);
      setEditIndex(null);
    } else {
      setCustomFields([
        ...customFields,
        { label: newFieldLabel, typeOfField, name },
      ]);
    }

    setNewFieldLabel("");
    setTypeOfField("");
  };

  return (
    <>
      <div className="inline-flex items-center justify-center w-full">
        <hr className="w-full h-1 my-8 bg-gray-200 border-0 rounded-sm dark:bg-gray-700" />
        <span className="absolute px-3 font-medium text-gray-900 -translate-x-1/2 bg-gray-50 left-1/2 dark:text-white dark:bg-gray-900">
          Custom Fields
        </span>
      </div>

      <div className="mb-4 justify-center px-3 py-4 bg-white dark:bg-[#1c2434] rounded-lg shadow-md">
        <div className="flex flex-wrap gap-2 justify-start mt-3 mb-3">
          {customFields.map((field, index) => (
            <div
              key={index}
              className="flex items-center bg-blue-100 text-blue-800 dark:bg-blue-900 text-sm font-medium px-4 py-2 rounded-full shadow-sm"
            >
              <span className="mr-2 dark:text-gray-300">{field.label}</span>
              <span className="text-gray-500 dark:text-gray-300 text-xs mr-2">| {field.typeOfField}</span>

              <button
                type="button"
                className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300 mr-1"
                onClick={() => {
                  setNewFieldLabel(field.label);
                  setTypeOfField(field.typeOfField);
                  setEditIndex(index);
                }}
                title="Edit"
              >
                ✏️
              </button>

              <button
                type="button"
                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                onClick={() =>
                  setCustomFields(customFields.filter((_, i) => i !== index))
                }
                title="Delete"
              >
                🗑
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 items-center">
          <input
            type="text"
            placeholder="Label Name"
            value={newFieldLabel}
            onChange={(e) => setNewFieldLabel(e.target.value)}
            className="p-2 border rounded w-full bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600"
          />
          <select
            value={typeOfField}
            onChange={(e) => setTypeOfField(e.target.value)}
            className="p-2 border rounded w-full bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600"
          >
            <option value="">Select Type</option>
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="date">Date</option>
          </select>
          <div className="col-span-1">
            <button
              type="button"
              onClick={handleAddOrUpdate}
              className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700 w-full"
            >
              {editIndex !== null ? "Update Field" : "Add Field"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CustomFieldManager;
