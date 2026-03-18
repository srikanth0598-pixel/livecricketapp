import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "./context/AuthContext";
import MainLayout from "./layouts/MainLayout";
import PublicLayout from "./layouts/PublicLayout";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Users = lazy(() => import("./pages/Users"));
const Teams = lazy(() => import("./pages/Teams"));
const Players = lazy(() => import("./pages/Players"));
const Tournaments = lazy(() => import("./pages/Tournaments"));
const Matches = lazy(() => import("./pages/Matches"));
const Scorecards = lazy(() => import("./pages/Scorecards"));
const Balls = lazy(() => import("./pages/Balls"));
const Home = lazy(() => import("./pages/Home"));
const LiveCenter = lazy(() => import("./pages/LiveCenter"));
const Fixtures = lazy(() => import("./pages/Fixtures"));
const Series = lazy(() => import("./pages/Series"));
const PublicTeams = lazy(() => import("./pages/PublicTeams"));

function Loading() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
      <CircularProgress color="primary" />
    </Box>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const hasPortalAccess = isAuthenticated && !!user && ["admin", "scorer"].includes(user.role);

  return hasPortalAccess ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/live" element={<LiveCenter />} />
          <Route path="/fixtures" element={<Fixtures />} />
          <Route path="/series" element={<Series />} />
          <Route path="/teams" element={<PublicTeams />} />
        </Route>

        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="teams" element={<Teams />} />
          <Route path="players" element={<Players />} />
          <Route path="tournaments" element={<Tournaments />} />
          <Route path="matches" element={<Matches />} />
          <Route path="scorecards" element={<Scorecards />} />
          <Route path="balls" element={<Balls />} />
        </Route>
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
