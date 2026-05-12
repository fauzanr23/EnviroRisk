import { FiAlignJustify } from "react-icons/fi";
import { useNavigate } from "react-router";
import enviroRiskLogo from "../assets/EnviroRisk Logo.png";
import { useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <header className="relative flex items-center justify-between border-b border-(--coastal-border) bg-(--coastal-surface) px-4 py-3 shadow-sm">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-2 text-(--coastal-secondary) transition hover:bg-teal-50"
        aria-label="Open sidebar"
      >
        <FiAlignJustify size={22} />
      </button>

      <div className="pointer-events-none absolute left-1/2 -translate-x-1/2">
        <img
          src={enviroRiskLogo}
          alt="EnviroRisk Logo"
          className="h-30 w-auto object-contain"
        />
      </div>

      <div className="flex items-center">
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-md border border-(--coastal-border) px-3 py-1.5 text-sm font-medium text-(--coastal-secondary) transition hover:bg-teal-50"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
