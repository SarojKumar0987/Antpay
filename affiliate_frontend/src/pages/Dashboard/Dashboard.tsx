import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import saveAs from 'file-saver';
import Headings from './DashComponents/Headings';
import ChartsSection from './DashComponents/ChartsSection';
import RecentActivity from './DashComponents/RecentActivity';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  clearAllDashboardCardData,
  getAllDashboardCardData,
} from '../../store/slices/Dashboard/getDashboardCardData';
import Loader from '../../custom';
import LatestLeadData from './DashComponents/LatestLeadData';
import {
  clearleadSubmissionTrendData,
  getLeadSubmissionTrendData,
} from '../../store/slices/Dashboard/getLeadSubmissionTrend';
import {
  clearLeadStatusPieData,
  getLeadStatusPieData,
} from '../../store/slices/Dashboard/getLeadStatusPieData';
import {
  clearCommissionEarningData,
  getCommissionEarningTrendData,
} from '../../store/slices/Dashboard/getCommissionEarningTrend';
import {
  clearProductCatLeadData,
  getProductCatLeadData,
} from '../../store/slices/Dashboard/getProductCatDashboardData';
import {
  clearRecentActivityData,
  getRecentActivityData,
} from '../../store/slices/Dashboard/getRecentActivityData';
import { clearLeads, getAllLead } from '../../store/slices/getAllLead';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaSearch } from 'react-icons/fa';
import { GoDownload } from 'react-icons/go';
import { IoDocumentText, IoList } from 'react-icons/io5';
import DashCard from './DashComponents/DashCard';
import toast from 'react-hot-toast';
import MarqueeMsg from './DashComponents/MarqueeMsg';
import { getRoleTitle } from '../../util/commonUtilityFunction';

type DurationFilter =
  | 'monthly'
  | 'quarterly'
  | 'yearly'
  | 'weekly'
  | 'halfyear'
  | 'custom';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [duration, setDuration] = useState<DurationFilter>('monthly');

  const { data, loading } = useSelector(
    (state: RootState): { data: any; loading: boolean } =>
      state.dashboardCardData,
  );

  const { data: leadSubmissionTrendData } = useSelector(
    (state: RootState): { data: any; loading: boolean } =>
      state.leadSubmissionTrendData,
  );

  const { data: leadStatusPieData } = useSelector(
    (state: RootState): { data: any; loading: boolean } =>
      state.leadStatusPieData,
  );

  const { data: commissionEarningData } = useSelector(
    (state: RootState): { data: any; loading: boolean } =>
      state.commissionEarningTrendData,
  );

  const { data: productCatLeadData } = useSelector(
    (state: RootState): { data: any; loading: boolean } =>
      state.productCatLeadData,
  );
  const { data: recentActivityData } = useSelector(
    (state: RootState): { data: any; loading: boolean } =>
      state.recentActivityData,
  );

  const { leads: allLeads } = useSelector(
    (state: RootState): { leads: any | null } => state.lead,
  );

  const isAdmin = localStorage.getItem('user_type') === '2';
  const roleType = getRoleTitle();
  const buddyType = (() => {
    try {
      const details = localStorage.getItem('userDetails');
      return JSON.parse(details || '{}')?.buddy_type;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    dispatch(getAllDashboardCardData({ duration }));
    dispatch(getLeadSubmissionTrendData({ duration }));
    dispatch(getLeadStatusPieData({ duration }));
    dispatch(getCommissionEarningTrendData({ duration }));
    dispatch(getProductCatLeadData({ duration }));
    dispatch(getRecentActivityData());
    dispatch(getAllLead());
    return () => {
      dispatch(clearAllDashboardCardData());
      dispatch(clearleadSubmissionTrendData());
      dispatch(clearLeadStatusPieData());
      dispatch(clearCommissionEarningData());
      dispatch(clearProductCatLeadData());
      dispatch(clearRecentActivityData());
      dispatch(clearLeads());
    };
  }, [dispatch, duration]);

  if (loading) return <Loader />;

  const handleExportToExcel = () => {
    try {
      const formatted = (allLeads || []).map((lead: any, idx: number) => {
        const base: any = {
          'S.No': idx + 1,
          Name: lead.name || '-',
          Phone: lead.phone || '-',
          Email: lead.email || '-',
          PAN: lead.pan_no || '-',
          Status: lead.application_status || '-',
          Verified: lead.is_verified ? 'Yes' : 'No',
          Created: lead.created_at
            ? new Date(lead.created_at).toLocaleString('en-IN')
            : '-',
        };
        Object.entries(lead.lead_fields || {}).forEach(([k, v]) => {
          base[`Field - ${k}`] = v;
        });
        return base;
      });

      const sheet = XLSX.utils.json_to_sheet(formatted);
      sheet['!cols'] = Object.keys(formatted[0] || {}).map(() => ({ wch: 20 }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, sheet, 'Leads');
      const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      saveAs(
        new Blob([buf], { type: 'application/octet-stream' }),
        'All_Leads.xlsx',
      );
    } catch {
      toast.error('Export failed.');
    }
  };

  const dashCards = [
    // BUTTONS
    {
      title: isAdmin ? 'All Leads' : 'Add New Lead',
      icon: isAdmin ? (
        <IoList className="text-white" />
      ) : (
        <FaPlus className="text-white" />
      ),
      bg: 'bg-green-500',
      textColor: 'text-white',
      onClick: () => navigate(isAdmin ? '/lead/listing' : '/services'),
    },
    {
      title: 'Download Leads Report',
      icon: <GoDownload className="text-white" />,
      bg: 'bg-blue-500',
      textColor: 'text-white',
      onClick: handleExportToExcel,
    },
    buddyType != 3 && {
      title: 'View Commission Report',
      icon: <IoDocumentText className="text-yellow-600" />,
      bg: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      onClick: () => navigate('/reports/commission-report'),
    },
    {
      title: 'Search Leads',
      icon: <FaSearch className="text-blue-600" />,
      bg: 'bg-white border border-gray-200',
      textColor: 'text-gray-800',
      onClick: () => navigate('/lead/listing'),
    },

    // DASHBOARD DATA
    buddyType != 3 && {
      title: 'Total Earnings',
      total: `₹${data?.total_earnings || 0}`,
    },
    {
      title: 'Total Leads',
      total: data?.total_leads || 0,
      subText: data?.leads_process || 0,
    },
    {
      title: 'Approved Leads',
      total: data?.leads_approved || 0,
    },
    {
      title: 'Rejected Leads',
      total: data?.leads_rejected || 0,
    },
    {
      title: 'Leads Under Review',
      total: data?.leads_process || 0,
    },
    {
      title: 'Total Verified',
      total: data?.leads_verified || 0,
    },
    buddyType != 3 && {
      title: 'Total Paid Commission',
      total: `₹${data?.commission_paid || 0}`,
    },
    buddyType != 3 && {
      title: 'Projected Commission',
      total: `₹${data?.projected_commission || 0}`,
    },
  ].filter(Boolean);

  return (
    <>
      {roleType === 'Buddy' || roleType === 'BizBuddy' || roleType === 'BizBuddy Executive' ? <MarqueeMsg /> : null}
      <Headings
        duration={duration}
        setDuration={setDuration}
        isAdmin={isAdmin}
      />

      {/* Combined DashCards */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
        {dashCards.map((card: any, idx: number) => (
          <DashCard key={idx} {...card} />
        ))}
      </div>

      {/* Charts and Activities */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ChartsSection
            trendData={
              leadSubmissionTrendData || {
                labels: [],
                submitted: [],
                approved: [],
                rejected: [],
                inProgress: [],
              }
            }
            statusDistributionData={
              leadStatusPieData || { approved: 0, rejected: 0, Progress: 0 }
            }
            commissionTrendData={
              commissionEarningData || { labels: [], total_commission: [] }
            }
            productCategories={productCatLeadData?.data || []}
          />
        </div>
        <div className="space-y-4 mt-4">
          <RecentActivity
            notifications={recentActivityData?.notifications || []}
          />
        </div>
        <div className="lg:col-span-3">
          <LatestLeadData leads={allLeads} />
        </div>
      </div>
    </>
  );
};

export default Dashboard;
