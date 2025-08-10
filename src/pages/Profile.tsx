// src/pages/Profile.tsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Container,
  Alert,
  CircularProgress,
  Link as MuiLink // Alias Link from MUI to avoid conflict with react-router-dom Link
} from '@mui/material';
import { getAuth, updatePassword, signOut } from 'firebase/auth'; // Import Firebase Auth functions
import { useNavigate } from 'react-router-dom';

import Wrapper from '../components/Wrapper';
import Header from '../components/Header';
import { useAuth } from '../components/hooks/AuthHooks'; // Custom auth hook
import { updateUserFirestoreData } from '../components/api/FirestoreService'; // Firestore service to update user data
import { USER_FIELDS } from '../components/constants/FirestoreConstants'; // Constants for user fields
import routes from '../routes'; // Your application routes

/**
 * Profile page component where users can manage their Challonge API key and password.
 */
const Profile = () => {
  const { user, challongeApiKey, isAuthLoading } = useAuth(); // Get user and API key from auth hook
  const auth = getAuth(); // Get Firebase Auth instance
  const navigate = useNavigate();

  const [currentChallongeApiKey, setCurrentChallongeApiKey] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Initialize API key field when challongeApiKey from hook is available
  useEffect(() => {
    if (challongeApiKey) {
      setCurrentChallongeApiKey(challongeApiKey);
    }
  }, [challongeApiKey]);

  // Redirect if user is not logged in after auth loading is complete
  useEffect(() => {
    if (!isAuthLoading && !user) {
      navigate(routes.signin); // Redirect to sign-in page
    }
  }, [user, isAuthLoading, navigate]);


  /**
   * Handles updating the Challonge API key in Firestore.
   */
  const handleUpdateApiKey = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'You must be logged in to update your API key.' });
      return;
    }
    setIsUpdating(true);
    setMessage(null);

    try {
      // Update the Challonge API key in the user's Firestore document
      await updateUserFirestoreData(user.uid, {
        [USER_FIELDS.CHALLONGE_API_KEY]: currentChallongeApiKey,
      });
      setMessage({ type: 'success', text: 'Challonge API key updated successfully!' });
      // The useAuth hook will re-fetch the updated API key automatically via onAuthStateChanged
    } catch (error: any) {
      console.error('Error updating API key:', error);
      setMessage({ type: 'error', text: `Failed to update API key: ${error.message}` });
    } finally {
      setIsUpdating(false);
    }
  };

  /**
   * Handles changing the user's password.
   */
  const handleChangePassword = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'You must be logged in to change your password.' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setIsUpdating(true);
    setMessage(null);

    try {
      // Firebase updatePassword requires re-authentication if too much time has passed.
      // For simplicity, we're directly calling it. In a real app, you'd prompt for re-auth.
      await updatePassword(user, newPassword);
      setMessage({ type: 'success', text: 'Password updated successfully! Please log in with your new password.' });
      setNewPassword('');
      setConfirmNewPassword('');
      // It's often a good practice to sign out the user after a password change
      // to force them to log in with the new credentials.
      await signOut(auth);
      navigate(routes.signin);
    } catch (error: any) {
      console.error('Error changing password:', error);
      // Handle specific Firebase errors for password change (e.g., 'auth/requires-recent-login')
      if (error.code === 'auth/requires-recent-login') {
        setMessage({
          type: 'error',
          text: 'Please re-authenticate to change your password. Log out and log back in, then try again.',
        });
      } else {
        setMessage({ type: 'error', text: `Failed to change password: ${error.message}` });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  if (isAuthLoading) {
    return (
      <>
        <Header />
        <Wrapper>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
            <CircularProgress />
            <Typography variant="h6" sx={{ ml: 2 }}>Loading profile...</Typography>
          </Box>
        </Wrapper>
      </>
    );
  }

  // If not loading and no user, the useEffect will redirect.
  // We can return null or a simple message here.
  if (!user) {
    return null;
  }

  return (
    <>
      <Header />
      <Wrapper>
        <Typography variant="h4" gutterBottom>
          User Profile
        </Typography>

        {message && (
          <Alert severity={message.type} sx={{ mb: 2 }}>
            {message.text}
          </Alert>
        )}

        <Paper elevation={3} sx={{ p: 4, mb: 4, borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
            Challonge API Key
          </Typography>
          <TextField
            label="Challonge API Key"
            value={currentChallongeApiKey}
            onChange={(e) => setCurrentChallongeApiKey(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
            sx={{ mb: 2 }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleUpdateApiKey}
            disabled={isUpdating || !currentChallongeApiKey.trim()}
            sx={{ mr: 2 }}
          >
            {isUpdating ? <CircularProgress size={24} /> : 'Update API Key'}
          </Button>
        </Paper>

        <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
            Change Password
          </Typography>
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
            sx={{ mb: 2 }}
          />
          <TextField
            label="Confirm New Password"
            type="password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
            sx={{ mb: 2 }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleChangePassword}
            disabled={isUpdating || !newPassword || newPassword !== confirmNewPassword}
          >
            {isUpdating ? <CircularProgress size={24} /> : 'Change Password'}
          </Button>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
            Note: You might need to re-authenticate (log out and log back in) if you haven't recently to change your password.
          </Typography>
        </Paper>
      </Wrapper>
    </>
  );
};

export default Profile;
