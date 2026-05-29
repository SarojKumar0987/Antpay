import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Phone, Mail } from 'lucide-react';
import { FaPlusCircle } from 'react-icons/fa';
import { IoIosCloseCircle } from 'react-icons/io';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import { authApi } from '../Authentication/api';
import { BASE_URL } from '../../util/siteConfig';
import no_data from '../../images/no_data.png';
import toast from 'react-hot-toast';
import { getRoleTitle } from '../../util/commonUtilityFunction';

interface Contact {
  id: number;
  mobile: string;
  email: string;
  address: string;
}

interface ContactForm {
  mobile: string;
  email: string;
  address: string;
}

const InfoCard = ({
  icon,
  title,
  content,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  content: string | string[];
  color: string;
}) => (
  <div className="text-center p-6 bg-gradient-to-br from-white to-gray-100 dark:from-boxdark dark:to-boxdark-light rounded-2xl shadow-md transition-transform transform hover:scale-105">
    <div className="flex justify-center mb-4">
      <div className={`p-4 rounded-full ${color} shadow-lg`}>{icon}</div>
    </div>
    <h4 className="font-semibold text-xl mb-3 text-gray-800 dark:text-white tracking-wide">
      {title}
    </h4>
    {Array.isArray(content) ? (
      content.map((item, idx) => (
        <p key={idx} className="text-gray-600 dark:text-gray-300 text-sm">
          {item}
        </p>
      ))
    ) : (
      <p className="text-gray-600 dark:text-gray-300 text-sm">{content}</p>
    )}
  </div>
);

const ContactPage: React.FC = () => {
  const [userType, setUserType] = useState<string | null>(null);
  const [contact, setContact] = useState<any>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<ContactForm>({
    mobile: '',
    email: '',
    address: '',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isAddNewContact, setIsAddNewContact] = useState(false);
  const token = localStorage.getItem('admin_token');

  const roleType =
    getRoleTitle() === 'Support Executive' || getRoleTitle() === 'Accountant';

  useEffect(() => {
    const type = localStorage.getItem('user_type');
    setUserType(type);

    if (type === '1') {
      axios
        .get(`${BASE_URL}/api/show/contact-details`)
        .then((res) => setContact(res.data.data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    } else if (type === '2') {
      fetchContacts();
    }
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/show/admin-contact-data`);
      setContacts(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch error:', error);
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId !== null) {
        await authApi.put(
          `${BASE_URL}/api/admin/update/contact-data/${editingId}`,
          form,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
      } else {
        await authApi.post(`${BASE_URL}/api/admin/store/contact-data`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      fetchContacts();
      setForm({ mobile: '', email: '', address: '' });
      setEditingId(null);
      setIsAddNewContact(false);
    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error(error?.response?.data?.error);
    }
  };

  const handleEdit = (contact: Contact) => {
    setForm({
      mobile: contact.mobile,
      email: contact.email,
      address: contact.address,
    });
    setEditingId(contact.id);
    setIsAddNewContact(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await authApi.delete(`${BASE_URL}/api/admin/delete/contact-data/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchContacts();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error?.response?.data?.error);
    }
  };

  const closeDialog = () => {
    setIsAddNewContact(false);
    setForm({ mobile: '', email: '', address: '' });
    setEditingId(null);
  };

  if (loading) {
    return <p className="text-center py-10 text-gray-500">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-white dark:from-gray-900 dark:to-gray-800 py-10 px-4">
      <Breadcrumb pageName="Contact Page" />

      {userType === '1' && contact ? (
        <div className="bg-white dark:bg-boxdark rounded-2xl shadow-xl p-10 max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-800 dark:text-white">
            Contact Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            <InfoCard
              icon={<MapPin className="w-6 h-6 text-white" />}
              title="ADDRESS"
              content={contact.address}
              color="bg-rose-500"
            />
            <InfoCard
              icon={<Phone className="w-6 h-6 text-white" />}
              title="PHONE"
              content={contact.mobile
                .split(',')
                .map((num: string) => num.trim())}
              color="bg-green-500"
            />
            <InfoCard
              icon={<Mail className="w-6 h-6 text-white" />}
              title="EMAIL"
              content={contact.email}
              color="bg-blue-500"
            />
          </div>
        </div>
      ) : (
        userType === '1' && (
          <div className="flex justify-center">
            <img src={no_data} alt="img" className="w-[100%] lg:w-[50%]" />
          </div>
        )
      )}

      {userType === '2' && (
        <div
          className={`transition-all duration-200 ${
            isAddNewContact ? 'blur-sm pointer-events-none' : ''
          }`}
        >
          {!roleType && (
            <div className="flex justify-end">
              <Button
                name="Add New"
                icons={<FaPlusCircle />}
                onClick={() => setIsAddNewContact(true)}
              />
            </div>
          )}
          <div className="flex flex-col gap-10">
            <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
              <div className="max-w-full overflow-x-auto">
                <table className="w-full table-auto hidden sm:table">
                  <thead>
                    <tr className="bg-gray-2 text-left dark:bg-meta-4">
                      <th className="border-b py-5 px-4 dark:border-strokedark text-black dark:text-white">
                        Mobile
                      </th>
                      <th className="border-b py-5 px-4 dark:border-strokedark text-black dark:text-white">
                        Email
                      </th>
                      <th className="border-b py-5 px-4 dark:border-strokedark text-black dark:text-white">
                        Address
                      </th>
                      <th className="border-b py-5 px-4 dark:border-strokedark text-black dark:text-white">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.map((contact) => (
                      <tr key={contact.id}>
                        <td className="border-b py-5 px-4 dark:border-strokedark">
                          {contact.mobile}
                        </td>
                        <td className="border-b py-5 px-4 dark:border-strokedark">
                          {contact.email}
                        </td>
                        <td className="border-b py-5 px-4 dark:border-strokedark">
                          {contact.address}
                        </td>
                        <td className="border-b py-5 px-4 dark:border-strokedark flex space-x-2">
                          {roleType ? (
                            <>
                              <button
                                onClick={() => handleEdit(contact)}
                                className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                              >
                                View
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleEdit(contact)}
                                className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                              >
                                Update
                              </button>
                              <button
                                onClick={() => handleDelete(contact.id)}
                                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Mobile View */}
                <div className="sm:hidden flex flex-col gap-4 mt-4">
                  {contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="bg-white p-4 rounded shadow-md dark:bg-boxdark"
                    >
                      <p>
                        <strong>Mobile:</strong> {contact.mobile}
                      </p>
                      <p>
                        <strong>Email:</strong> {contact.email}
                      </p>
                      <p>
                        <strong>Address:</strong> {contact.address}
                      </p>
                      <div className="mt-3 flex space-x-3">
                        <button
                          onClick={() => handleEdit(contact)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-sm"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDelete(contact.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {isAddNewContact && (
        <div className="fixed inset-0 bg-gray-700 bg-opacity-60 flex justify-center items-center z-50">
          <div className="relative bg-white dark:bg-boxdark p-6 rounded shadow-md max-w-sm w-full">
            <IoIosCloseCircle
              className="absolute top-2 cursor-pointer right-2 hover:text-gray-800 p-2 rounded-full"
              size={40}
              color="red"
              onClick={closeDialog}
            />
            <h3 className="text-xl font-semibold mb-6 text-black dark:text-white text-center">
              {editingId !== null ? 'Update Contact' : 'Add New Contact'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-1 sm:mb-4">
                <label
                  htmlFor="mobile"
                  className="md-2.5 block font-medium text-black dark:text-white"
                >
                  Mobile
                </label>
                <input
                  type="text"
                  name="mobile"
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="Mobile"
                  className="w-full border border-stroke dark:border-strokedark p-2 rounded text-black dark:text-black"
                />
              </div>

              <div className="mb-1 sm:mb-4">
                <label
                  htmlFor="mobile"
                  className="md-2.5 block font-medium text-black dark:text-white"
                >
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="w-full border border-stroke dark:border-strokedark p-2 rounded text-black dark:text-black"
                />
              </div>

              <div className="mb-1 sm:mb-4">
                <label
                  htmlFor="mobile"
                  className="md-2.5 block font-medium text-black dark:text-white"
                >
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Address"
                  className="w-full border border-stroke dark:border-strokedark p-2 rounded text-black dark:text-black"
                />
              </div>
              <div className="flex justify-center">
                {!roleType && (
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 w-1/2"
                  >
                    {editingId !== null ? 'Update' : 'Add'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactPage;
