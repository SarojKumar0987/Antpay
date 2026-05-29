import { useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import Breadcrumb from '../components/Breadcrumbs/Breadcrumb';
import { AppDispatch } from '../store/storeRout';
import { USER_TYPE, ADMIN_ROLE_TYPE } from '../util/siteConfig';
import {
  getUserDetails,
  clearUserDetails,
} from '../store/slices/getUserDetails';
import {
  getAdminDetails,
  clearAdminDetails,
} from '../store/slices/Admin/getAdminDetails';
import AdminProfile from './Profile/AdminProfile';
import UserProfile from './Profile/UserProfile';

const Settings = () => {
  const dispatch = useDispatch<AppDispatch>();
  const isAdmin = localStorage.getItem(USER_TYPE) === ADMIN_ROLE_TYPE;

  const fetchDetails = useCallback(() => {
    dispatch(isAdmin ? getAdminDetails() : getUserDetails());
  }, [dispatch, isAdmin]);

  useEffect(() => {
    fetchDetails();
    return () => {
      dispatch(isAdmin ? clearAdminDetails() : clearUserDetails());
    };
  }, [fetchDetails, dispatch, isAdmin]);

  const handleSuccess = fetchDetails;
  const handleFailure = () => console.error('Failed!');

  const ProfileComponent = isAdmin ? AdminProfile : UserProfile;

  return (
    <div className="mx-auto max-w-270">
      <Breadcrumb pageName="Profile" />
      <ProfileComponent onSuccess={handleSuccess} onFailure={handleFailure} />
    </div>
  );
};

export default Settings;
