import { Navigate, Outlet } from "react-router";
import Footer from "../components/Footer";
import { useSelector } from "react-redux";

export default function AuthLayout() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 bg-(--coastal-bg)">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
