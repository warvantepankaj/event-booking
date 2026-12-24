import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/hooks/useAuth";
import { Button } from "../ui/button";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <header className="border-b bg-background">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-bold">
          Eventify
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/">Events</Link>

          {user?.role === "CUSTOMER" && (
            <Link to="/my-bookings">My Bookings</Link>
          )}

          {user?.role === "ORGANIZER" && (
            <>
              <Link to="/my-events">My Events</Link>
              <Link to="/events/create">Create Event</Link>
            </>
          )}

          <span className="hidden text-sm text-muted-foreground sm:inline">
            {user?.name}
          </span>

          <Button variant="outline" size="sm" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </nav>
    </header>
  );
}