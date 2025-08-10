import React, { Suspense } from "react";
import { Route, Routes, Navigate } from "react-router-dom";

import routes from "./routes";
import Signin from "./pages/Signin";
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import HowToUse from "./pages/HowToUse";

// --- Lazy Load Page Components ---
// These components and their dependencies will only be loaded
// when the user navigates to the corresponding route.
const Dashboard = React.lazy(() => import("./pages/Dashboard"));
const TournamentPage = React.lazy(() => import("./pages/TournamentPage"));
const Profile = React.lazy(() => import("./pages/Profile")); // Lazy load Profile page

// Import other page components that may or may not depend on Firebase


const App = () => {
  return (
    <Suspense fallback={<div>Loading application...</div>}> {/* Provide a fallback for lazy loading */}
      <Routes>
        {/* Public routes */}
        <Route path={routes.home} element={<Home />} />
        <Route path={routes.signin} element={<Signin />} />
        <Route path={routes.signup} element={<SignUp />} />
        <Route path={routes.howtouse} element={<HowToUse />} />

        {/* Routes that might require authentication or lazy loading */}
        <Route path={routes.dashboard} element={<Dashboard />} />
        <Route path={routes.tournament} element={<TournamentPage />} />
        <Route path={routes.profile} element={<Profile />} /> {/* New Profile route */}

        {/* Catch-all route to redirect to home */}
        <Route path="*" element={<Navigate to={routes.home} />} />
      </Routes>
    </Suspense>
  );
};

export default App;
