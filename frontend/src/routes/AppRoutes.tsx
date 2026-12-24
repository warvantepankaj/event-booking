
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import { Button } from "../components/common/Button";
import { Loader } from "../components/common/Loader";

import { Login } from "../features/auth/pages/Login";
import { Register } from "../features/auth/pages/Register";
import { useAuth } from "../features/auth/hooks/useAuth";

import MainLayout from "../components/layout/MainLayout";

import EventsPage from "../features/events/pages/EventsPage";
import EventDetailsPage from "../features/events/pages/EventDetailsPage";
import CreateEventPage from "../features/events/pages/CreateEventPage";
import EditEventPage from "../features/events/pages/EditEventPage";
import MyEventsPage from "../features/events/pages/MyEventsPage";

import MyBookingsPage from "../features/bookings/pages/MyBookingsPage";

type UserRole = "CUSTOMER" | "ORGANIZER" | "ADMIN";

function Home() {
  const { error, loading, logout, user } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <Loader label="Checking your session" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="home-page">
      <p className="brand">
        eventify<span>.</span>
      </p>

      <h1>Welcome, {user.name}</h1>

      <p>You’re signed in as {user.email}.</p>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <Button onClick={handleLogout}>Sign out</Button>
    </main>
  );
}

function ProtectedRoute({
  allowedRoles,
}: {
  allowedRoles?: UserRole[];
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader label="Checking your session" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(user.role as UserRole)
  ) {
    return <Navigate to="/" replace />;
  }

  return <MainLayout />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Authentication routes */}
      <Route element={<Login />} path="/login" />
      <Route element={<Register />} path="/register" />

      {/* Authenticated routes - CUSTOMER and ORGANIZER */}
      <Route element={<ProtectedRoute />}>
        <Route element={<EventsPage />} path="/" />
        <Route
          element={<EventDetailsPage />}
          path="/events/:id"
        />

        {/* Customer routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]} />
          }
        >
          <Route
            element={<MyBookingsPage />}
            path="/my-bookings"
          />
        </Route>

        {/* Organizer routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["ORGANIZER"]} />
          }
        >
          <Route
            element={<MyEventsPage />}
            path="/my-events"
          />

          <Route
            element={<CreateEventPage />}
            path="/events/create"
          />

          <Route
            element={<EditEventPage />}
            path="/events/:id/edit"
          />
        </Route>
      </Route>

      {/* Fallback */}
      <Route element={<Navigate to="/" replace />} path="*" />
    </Routes>
  );
}
