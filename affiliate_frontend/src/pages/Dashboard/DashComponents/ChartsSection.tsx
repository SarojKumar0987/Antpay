import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';

const COLORS = ['#53e076', '#eb5a36', '#FACC15'];

interface ChartsSectionProps {
  trendData: {
    labels: string[];
    submitted: number[];
    approved: number[];
    rejected: number[];
    in_process: number[];
    status: boolean;
  };
  statusDistributionData: {
    labels: string[];
    approved: number[];
    rejected: number[];
    progress: number[];
  };
  commissionTrendData: {
    status: boolean;
    message: string;
    data: {
      labels: string[];
      total_commission: (number | string)[];
    };
  };
  productCategories: {
    labels: string[];
    categories: Record<string, number[]>;
  };
}

const ChartsSection: React.FC<ChartsSectionProps> = ({
  trendData,
  statusDistributionData,
  commissionTrendData,
  productCategories,
}) => {
  const buddyType = (() => {
    try {
      const details = localStorage.getItem('userDetails');
      return JSON.parse(details || '{}')?.buddy_type;
    } catch {
      return null;
    }
  })();

  const lineChartData =
    trendData?.labels?.map((label, index) => ({
      name: label,
      Submitted: trendData.submitted[index],
      Approved: trendData.approved[index],
      Rejected: trendData.rejected[index],
      'In Progress': trendData.in_process?.[index] || 0,
    })) || [];

  const pieKeyMap: Record<string, keyof typeof statusDistributionData> = {
    Approved: 'approved',
    Rejected: 'rejected',
    'In Progress': 'progress',
  };

  const pieData = Object.entries(pieKeyMap).map(([label, key]) => ({
    name: label,
    value: Array.isArray(statusDistributionData[key])
      ? statusDistributionData[key].reduce((a: any, b: any) => a + b, 0)
      : 0,
  }));

  const commissionData =
    commissionTrendData?.data?.labels?.map((label, index) => ({
      name: label,
      value: parseFloat(
        String(commissionTrendData.data.total_commission[index] || 0),
      ),
    })) || [];

  const { labels = [], categories = {} } = productCategories || {};
  const categoryArray = Object.entries(categories).map(([name, values]) => {
    const value = values?.reduce(
      (a, b) => a + (typeof b === 'number' ? b : 0),
      0,
    );
    return { name, value };
  });
  const total = categoryArray.reduce((a, b) => a + b.value, 0);
  const categoryData = categoryArray.map((item) => ({
    ...item,
    percentage: total ? Math.round((item.value / total) * 100) : 0,
  }));
  const maxPercent = Math.max(...categoryData.map((c) => c.percentage), 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 mt-4">
      {/* Line Chart */}
      <ChartCard title="Leads Submission Trend">
        <LineChart data={lineChartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="Submitted"
            stroke="#3B82F6"
            strokeWidth={3}
          />
          <Line
            type="monotone"
            dataKey="Approved"
            stroke="#10B981"
            strokeWidth={3}
          />
          <Line
            type="monotone"
            dataKey="Rejected"
            stroke="#F97316"
            strokeWidth={3}
          />
          <Line
            type="monotone"
            dataKey="In Progress"
            stroke="#EAB308"
            strokeWidth={3}
          />
        </LineChart>
      </ChartCard>

      {/* Pie Chart */}
      <ChartCard title="Lead Status Distribution">
        <PieChart>
          <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={70}>
            {pieData.map((entry, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Legend />
        </PieChart>
      </ChartCard>

      {/* Bar Chart – Only if buddyType !== 3 */}
      <div
        className={`transition-all ${
          buddyType == 3 ? 'hidden' : 'block'
        } col-span-2 lg:col-span-1`}
      >
        <ChartCard title="Commission Earnings Trend">
          <BarChart data={commissionData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="value"
              fill="#3B82F6"
              barSize={32}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartCard>
      </div>

      {/* Product Category Bar */}
      <ChartCard title="Lead by Product Category" fullWidth={buddyType == 3}>
        <ul className="space-y-4 text-sm">
          {categoryData.map((item, idx) => (
            <li key={idx}>
              <div className="flex justify-between mb-1 text-gray-800 dark:text-gray-100">
                <span>{item.name}</span>
                <span>{item.percentage}%</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded">
                <div
                  className="h-2 rounded bg-blue-500"
                  style={{ width: `${(item.percentage / maxPercent) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </ChartCard>
    </div>
  );
};

export default ChartsSection;

// Reusable wrapper for consistent card styling
const ChartCard: React.FC<{
  title: string;
  children: any;
  fullWidth?: boolean;
}> = ({ title, children, fullWidth }) => {
  const useIsSmallScreen = () => {
    const [isSmallScreen, setIsSmallScreen] = useState<boolean>(false);

    useEffect(() => {
      const checkScreen = () => {
        setIsSmallScreen(window.innerWidth < 1024); // Tailwind lg = 1024px
      };
      checkScreen();

      window.addEventListener('resize', checkScreen);
      return () => window.removeEventListener('resize', checkScreen);
    }, []);

    return isSmallScreen;
  };
  const isSmallScreen = useIsSmallScreen();
  const applyFullWidth = isSmallScreen || fullWidth === true;

  return (
    <div
      className={`bg-white dark:bg-[#2e3b55] p-4 rounded-lg shadow-sm h-[300px] sm:h-[280px] ${
        applyFullWidth ? 'col-span-2' : 'col-span-1'
      }`}
    >
      <h3 className="font-semibold mb-3 text-gray-800 dark:text-gray-200">
        {title}
      </h3>
      <ResponsiveContainer width="100%" height="80%">
        {children}
      </ResponsiveContainer>
    </div>
  );
};
