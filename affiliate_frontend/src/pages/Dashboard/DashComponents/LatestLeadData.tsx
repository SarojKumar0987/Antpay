import React from 'react';

const latestLeads = [
  {
    name: 'Arit Sharma',
    phone: '+91 98765 43210',
    product: 'Personal Loan',
    time: 'Jun 17, 2025',
  },
  {
    name: 'Manali Jain',
    phone: '+91 98123 45678',
    product: 'Health Insurance',
    time: 'Jun 16, 2025',
  },
  {
    name: 'Rahul Verma',
    phone: '+91 91234 56789',
    product: 'HDFC Millennia',
    time: 'Jun 15, 2025',
  },
  {
    name: 'Sneha Patel',
    phone: '+91 99887 76655',
    product: 'Home Loan',
    time: 'Jun 14, 2025',
  },
  {
    name: 'Ritesh Nair',
    phone: '+91 90000 11223',
    product: 'SBI SimplySAVE',
    time: 'Jun 13, 2025',
  },
];

interface Lead {
  name: string;
  phone: string;
  email: string;
  product_category?: {
    product_category: string;
  };
  product_sub_category?: {
    sub_category: string;
  };
  state: string;
  city: string;
  created_at: string;
}

interface LatestLeadDataProps {
  leads: Lead[];
}

const LatestLeadData: React.FC<LatestLeadDataProps> = ({ leads }) => {
  const processedLeads = Array.isArray(leads)
  ? leads.slice(0, 5).map((lead) => ({
      name: lead.name || '-',
      phone: lead.phone || '-',
      email: lead.email || '-',
      productCat: lead.product_category?.product_category || '-',
      product: lead.product_sub_category?.sub_category || '-',
      state: lead.state || '-',
      city: lead.city || '-',
      date: lead.created_at
        ? new Date(lead.created_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : '-',
    }))
  : [];

  return (
    <div className="bg-white dark:bg-[#2e3b55] p-4 rounded-lg shadow-sm h-[260px] overflow-y-auto">
      <h3 className="font-semibold mb-3 dark:text-gray-200">New Leads</h3>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="text-gray-500">
             <th className="pb-2 dark:text-gray-200">Name</th>
              <th className="pb-2 dark:text-gray-200">Phone</th>
              <th className="pb-2 dark:text-gray-200">Email</th>
              <th className="pb-2 dark:text-gray-200">Product Category</th>
              <th className="pb-2 dark:text-gray-200">Product</th>
              <th className="pb-2 dark:text-gray-200">State</th>
              <th className="pb-2 dark:text-gray-200">City</th>
              <th className="pb-2 text-right dark:text-gray-200">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
           {processedLeads.map((lead, index) => (
              <tr key={index} className="bg-gray-50 dark:bg-[#4f6083]">
                <td className="py-2 dark:text-gray-200">{lead.name}</td>
                <td className="py-2 dark:text-gray-200">{lead.phone}</td>
                <td className="py-2 dark:text-gray-200">{lead.email}</td>
                <td className="py-2 dark:text-gray-200">{lead.productCat}</td>
                <td className="py-2 dark:text-gray-200">{lead.product}</td>
                <td className="py-2 dark:text-gray-200">{lead.state}</td>
                <td className="py-2 dark:text-gray-200">{lead.city}</td>
                <td className="py-2 text-right text-gray-500 dark:text-gray-200">{lead.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-2 text-sm">
        {processedLeads.map((lead, index) => (
          <div
            key={index}
            className="bg-gray-50 dark:bg-[#4f6083] px-3 py-2 rounded shadow-sm"
          >
            <div className="font-medium dark:text-gray-300">{lead.name}</div>
            <div className="text-gray-600 dark:text-gray-200">📞 {lead.phone}</div>
            <div className="text-gray-600 dark:text-gray-200">📧 {lead.email}</div>
            <div className="text-gray-600 dark:text-gray-200">📦 {lead.product}</div>
            <div className="text-gray-600 dark:text-gray-200">
              🏙️ {lead.city}, {lead.state}
            </div>
            <div className="text-gray-400 text-xs text-right dark:text-gray-200">{lead.date}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LatestLeadData;
