import {
  useRef,
  useState,
} from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAuth } from "@/features/auth/hooks/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const toggle = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  // Close mobile navigation
  function closeMenu() {
    setOpen(false);
  }

  // Logout user
  async function signOut() {
    if (busy) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch {
      setError(
        "Sign out failed. Please try again."
      );

      setBusy(false);
    }
  }

  return (
    <header className="border-b bg-card">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4"
        onKeyDown={(e) => {
          if (open && e.key === "Escape") {
            closeMenu();

            toggle.current?.focus();
          }
        }}
      >
        {/* Brand logo */}
        <Link
          to="/"
          className="brand mr-auto"
          onClick={closeMenu}
        >
          eventify<span>.</span>
        </Link>

        {/* Mobile menu button */}
        <Button
          ref={toggle}
          variant="outline"
          size="icon"
          className="size-11 lg:hidden"
          aria-label={
            open ? "Close menu" : "Open menu"
          }
          aria-controls="nav-links"
          aria-expanded={open}
          onClick={() =>
            setOpen((value) => !value)
          }
        >
          {open ? <X /> : <Menu />}
        </Button>

        {/* Navigation links */}
        <div
          id="nav-links"
          className={`${
            open ? "flex" : "hidden"
          } w-full flex-col gap-2 lg:flex lg:w-auto lg:flex-row lg:items-center`}
        >
          {/* Common navigation */}
          <NavLink
            to="/"
            end
            className="nav-link"
            onClick={closeMenu}
          >
            Events
          </NavLink>

          {/* Customer navigation */}
          {user?.role === "CUSTOMER" && (
            <NavLink
              to="/my-bookings"
              className="nav-link"
              onClick={closeMenu}
            >
              My Bookings
            </NavLink>
          )}

          {/* Organizer navigation */}
          {user?.role === "ORGANIZER" && (
            <>
              <NavLink
                to="/my-events"
                className="nav-link"
                onClick={closeMenu}
              >
                My Events
              </NavLink>

              <Button
                nativeButton={false}
                className="h-11 px-4"
                render={
                  <Link
                    to="/events/create"
                    onClick={closeMenu}
                  />
                }
              >
                <Plus />

                Create event
              </Button>
            </>
          )}

          {/* Authenticated user */}
          <span className="truncate px-3 py-2 text-sm text-muted-foreground lg:max-w-44">
            {user?.name}
          </span>

          {/* Logout button */}
          <Button
            variant="outline"
            className="h-11"
            onClick={signOut}
            disabled={busy}
          >
            <LogOut />

            {busy ? "Signing out…" : "Logout"}
          </Button>
        </div>
      </nav>

      {/* Logout error */}
      {error && (
        <p
          role="alert"
          className="pb-3 text-center text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </header>
  );
}