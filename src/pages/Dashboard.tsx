// src/pages/Dashboard.tsx

import React from "react";
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  CircularProgress,
  Grid, // Import Grid for layout
  Card, // Import Card for a nicer look
  CardContent,
  CardActions,
  Link as MuiLink // Alias Link from MUI to avoid conflict with react-router-dom Link
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom"; // For internal routing links

// Import shared components
import Wrapper from "../components/Wrapper";
import Header from "../components/Header";

// Import custom hooks
import { useAuth } from "../components/hooks/AuthHooks";
import { useDashboardTournaments } from "../components/hooks/DashboardDataHook";

// Import route definitions
import routes from "../routes";

/**
 * The Dashboard component displays a welcome message and a list of active tournaments
 * fetched from Challonge for the authenticated user. It also provides navigation
 * to the user profile page.
 */
const Dashboard = () => {
  const { user, challongeApiKey, isAuthLoading } = useAuth();
  const { tournaments, loading, error } = useDashboardTournaments();
  const navigate = useNavigate();

  // Handle Authentication Loading and Redirection
  if (isAuthLoading) {
      console.log("Dashboard: Authentication state is still loading.");
      return (
          <>
            <Header />
            <Wrapper>
              <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2 }}>Checking authentication...</Typography>
              </Box>
            </Wrapper>
          </>
      );
  }

  if (!user) {
    console.log("Dashboard: User not authenticated, redirecting to signin.");
    navigate(routes.signin); // Redirect to sign-in page if not authenticated
    return null;
  }

  return (
    <>
      <Header />
      <Wrapper>
        <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
          Welcome, {user.email || 'User'}!
        </Typography>

        <Grid container spacing={4}>
          {/* User Actions Card */}
          <Grid item xs={12} md={4}>
            <Card elevation={3} sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent>
                <Typography variant="h5" component="h2" gutterBottom>
                  Your Account
                </Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
                  Manage your profile settings and API keys.
                </Typography>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(routes.profile)}
                  sx={{ mt: 2, width: '100%' }}
                >
                  Go to Profile
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Active Tournaments Card */}
          <Grid item xs={12} md={8}>
            <Card elevation={3} sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent>
                <Typography variant="h5" component="h2" gutterBottom>
                  Active Tournaments
                </Typography>
                {loading ? (
                  <Box display="flex" justifyContent="center" alignItems="center" minHeight="150px">
                    <CircularProgress />
                    <Typography variant="body1" sx={{ ml: 2 }}>Loading tournaments...</Typography>
                  </Box>
                ) : error ? (
                  <Typography variant="body1" color="error">
                    Error loading tournaments: {error}
                  </Typography>
                ) : tournaments.length > 0 ? (
                  <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                    {tournaments.map((tournament) => (
                      <ListItem key={tournament.id} disablePadding sx={{ mb: 1 }}>
                        <Card variant="outlined" sx={{ width: '100%', borderRadius: 1 }}>
                          <CardContent sx={{ p: 2 }}>
                            <Typography variant="h6" component="div">
                              {tournament.name}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              Status: {tournament.state}
                            </Typography>
                          </CardContent>
                          <CardActions sx={{ justifyContent: 'flex-end', p: 1 }}>
                            <Link to={`/tournament/${tournament.id}`} style={{ textDecoration: 'none' }}>
                              <Button size="small" variant="outlined">View Tournament</Button>
                            </Link>
                          </CardActions>
                        </Card>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body1" color="textSecondary">
                    No active tournaments found.
                  </Typography>
                )}
                {!challongeApiKey && (
                  <Typography variant="body2" color="warning.main" sx={{ mt: 2 }}>
                    Please add your Challonge API key in your <MuiLink component={Link} to={routes.profile}>profile settings</MuiLink> to see your tournaments.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Wrapper>
    </>
  );
};

export default Dashboard;
