import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import Button from '../../custom/Button';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { authApi } from '../Authentication/api';
import siteConfig from '../../util/siteConfig';
import toast from 'react-hot-toast';
import Loader from '../../custom';
import ReactSpeedometer from 'react-d3-speedometer';

interface EligibilityData {
  score?: number;
  prequalified?: boolean;
  qualified?: boolean;
  // Add other fields here if needed
}

const EligibilityStatus: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [eligibleState, setEligibleState] = useState<EligibilityData>({});

  const { id } = useParams<{ id: string }>();

  const leadData = location?.state?.data || null;


  useEffect(() => {
    const fetchEligibilityCheck = async (id: any) => {
      try {
        if (!id && !leadData) {
          toast.error('No ID or lead data provided for eligibility check');
          navigate('/services');
          return;
        } else {
          const eligibilityResponce = await authApi.post(
            `${siteConfig.CHECK_LEAD_QUALIFY}/${id}`,
          );
          if (
            eligibilityResponce?.status === 200 ||
            eligibilityResponce?.status === 201
          ) {
            // toast.success(
            //   eligibilityResponce?.data?.message ||
            //     'Eligibility check successful',
            // );
            setEligibleState(eligibilityResponce?.data?.data?.data || {});
          }
        }
      } catch (error) {
        toast.error('Error fetching eligibility check data');
        console.error('Error fetching eligibility check data:', error);
      } finally {
        setTimeout(() => setLoading(false), 2000); // Simulate a 2-second delay
      }
    };
    fetchEligibilityCheck(id);
  }, [id, navigate]);

  if (loading) return <Loader pleaseWait />;

  const handleClick = () => {
    if (!id && !leadData) {
      toast.error('No ID or lead data provided for application');
      return;
    } else {
      navigate(`/services/apply/${id}`, {
        state: { data: leadData },
      });
    }
  };
  const userScore = eligibleState.score; // This should be dynamically fetched or calculated based on user data
  const isEligible = eligibleState.prequalified && eligibleState.qualified;

  return (
    <>
      <Breadcrumb pageName="Eligibility Check" />
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md mt-10">
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-15">
          <div className="flex justify-center md:justify-start">
            <ReactSpeedometer
              maxValue={900}
              value={userScore}
              needleColor="red"
              startColor="green"
              segments={10}
              endColor="blue"
              textColor="black"
              needleHeightRatio={0.7}
              width={300}
              height={200}
            />
          </div>

          <div className="flex flex-col justify-center max-w-xl text-center md:text-left">
            {isEligible ? (
              <>
                <p className="font-semibold text-lg text-gray-800 dark:text-success-400 mb-4 leading-relaxed">
                  You have enquired about{' '}
                  <span className="text-primary font-bold">
                    {leadData.parent_category_name}
                  </span>{' '}
                  (
                  <span className="text-primary font-bold">
                    {leadData.sub_category}
                  </span>
                  ). Based on your provided data, you are{' '}
                  <span className="text-success font-semibold">Eligible</span>{' '}
                  for this service. Please click the button below to proceed.
                </p>
                <div className="flex gap-4 mt-4">
                  <Button name="Apply Now" onClick={handleClick} />
                </div>
              </>
            ) : (
              <>
                <p className="font-semibold text-lg text-red-600 dark:text-red-400 mb-4 leading-relaxed">
                  Unfortunately, you are not eligible for your selected service
                  at this moment based on your provided data.
                </p>
                <div className="flex justify-start mt-4">
                  <Button
                    name="Back to Services"
                    onClick={() => navigate('/services')}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* <div className="mt-10">
        <p className="mb-3 font-semibold text-lg text-success dark:text-success-400">
          Secondary offers : Loans upto 2 Lakh
        </p>
        <div className="mt-7 flex justify-center items-center">
          <Button name="Proceed with Offer" />
        </div>
      </div> */}
    </>
  );
};

export default EligibilityStatus;
