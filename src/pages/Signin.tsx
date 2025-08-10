// src/pages/Signin.tsx

import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Link as MuiLink,
  Alert,
  CircularProgress,
  Paper,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "firebase/auth"; // Import signOut
import routes from "../routes";
import { useAuth } from "../components/hooks/AuthHooks"; // Import useAuth to check login status
import Header from "../components/Header";
import Wrapper from "../components/Wrapper";

/**
 * Signin page component for user authentication.
 */
const Signin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const auth = getAuth();
  const navigate = useNavigate();
  const { user, isAuthLoading } = useAuth(); // Get user and auth loading status

  /**
   * Handles the sign-in process.
   */
  const handleSignIn = async () => {
    setLoading(true);
    setMessage(null); // Clear previous messages
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMessage({ type: 'success', text: 'Signed in successfully!' });
      navigate(routes.dashboard); // Redirect to dashboard on success
    } catch (error: any) {
      console.error("Sign-in error:", error);
      setMessage({ type: 'error', text: `Sign-in failed: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles sending a password reset email.
   */
  const handleForgotPassword = async () => {
    if (!email) {
      setMessage({ type: 'error', text: 'Please enter your email to reset password.' });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage({ type: 'success', text: 'Password reset email sent! Check your inbox.' });
    } catch (error: any) {
      console.error("Forgot password error:", error);
      setMessage({ type: 'error', text: `Failed to send reset email: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles the user sign-out process.
   */
  const handleSignOut = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await signOut(auth);
      console.log("User signed out successfully from Signin page.");
      setMessage({ type: 'success', text: 'You have been signed out.' });
      // Optionally clear form fields after sign out if desired
      setEmail('');
      setPassword('');
      // No need to navigate, as useAuth will update and the page will re-render
    } catch (error: any) {
      console.error("Error signing out:", error);
      setMessage({ type: 'error', text: `Sign-out failed: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <Wrapper>
        <Paper elevation={3} sx={{ p: 4, borderRadius: 2, maxWidth: 400, mx: 'auto', mt: 8 }}>
          {isAuthLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="150px">
              <CircularProgress />
              <Typography variant="h6" sx={{ ml: 2 }}>Checking session...</Typography>
            </Box>
          ) : user ? ( // If user is logged in, show sign out option
            <Box textAlign="center">
              <Typography variant="h5" component="h1" gutterBottom sx={{ mb: 3 }}>
                Welcome back!
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                You are currently signed in as <strong>{user.email}</strong>.
              </Typography>
              <Button
                variant="contained"
                color="secondary"
                onClick={handleSignOut}
                disabled={loading}
                fullWidth
                sx={{ mb: 2, py: 1.5 }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign Out'}
              </Button>
              <MuiLink component={Link} to={routes.dashboard} variant="body2">
                Go to Dashboard
              </MuiLink>
              {message && (
                <Alert severity={message.type} sx={{ mt: 2 }}>
                  {message.text}
                </Alert>
              )}
            </Box>
          ) : ( // If no user, show sign in form
            <>
              <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 3 }}>
                Sign In
              </Typography>

              {message && (
                <Alert severity={message.type} sx={{ mb: 2 }}>
                  {message.text}
                </Alert>
              )}

              <TextField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                margin="normal"
                variant="outlined"
                sx={{ mb: 2 }}
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                margin="normal"
                variant="outlined"
                sx={{ mb: 3 }}
              />
              <Button
                variant="contained"
                color="primary"
                onClick={handleSignIn}
                disabled={loading || !email || !password}
                fullWidth
                sx={{ mb: 2, py: 1.5 }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                <MuiLink component={Link} to={routes.signup} variant="body2">
                  Don't have an account? Sign Up
                </MuiLink>
                <MuiLink component="button" variant="body2" onClick={handleForgotPassword} disabled={loading}>
                  Forgot password?
                </MuiLink>
              </Box>
            </>
          )}
        </Paper>
      </Wrapper>
    </>
  );
};

export default Signin;
