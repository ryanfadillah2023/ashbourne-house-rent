import { Link, NavLink, useNavigate } from "react-router-dom";
import { BrandLogo } from "./BrandMark";
import { useAuth } from "../context/AuthContext";
import { dashboardPath } from "../api/axios";
import DisplayMenu from "./DisplayMenu";
import UserChip from "./UserChip";
import { ArrowRightStartOnRectangleIcon } from "@heroicons/react/20/solid";

const navClass = ({ isActive }) =>
  `text-sm transition hover:text-zinc-50 ${isActive ? "text-zinc-50" : "text-zinc-400"}`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-fg/[0.08] bg-zinc-950/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        <Link to={user ? dashboardPath(user) : "/"} aria-label="Ashbourne home">
          <BrandLogo />
        </Link>

        {user ? (
          <div className="flex items-center gap-3 sm:gap-4">
            <UserChip user={user} />
            <span className="h-6 w-px bg-fg/10" aria-hidden="true" />
            <DisplayMenu />
            <button onClick={handleLogout} className="btn-outline h-9" aria-label="Log Out">
              <ArrowRightStartOnRectangleIcon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4 sm:gap-6">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <NavLink to="/login" className={navClass}>
              Login
            </NavLink>
            <DisplayMenu />
            <Link to="/register" className="btn-primary px-3.5! py-1.5!">
              Register
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
