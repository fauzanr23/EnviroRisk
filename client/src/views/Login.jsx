import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { GoogleLogin } from "@react-oauth/google";
import Toastify from "toastify-js";
import enviroRiskLogo from "../assets/EnviroRisk Logo.png";
import { useDispatch, useSelector } from "react-redux";
import { googleLoginAsync, loginAsync } from "../features/auth/authSlice";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(loginAsync({ email, password })).unwrap();
      navigate("/");
    } catch (error) {
      Toastify({
        text: typeof error === "string" ? error : "Login failed",
        duration: 3000,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
          background: "#FF0000",
        },
      }).showToast();
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const data = await dispatch(googleLoginAsync(credentialResponse.credential)).unwrap();
      navigate(data.isFirstLogin ? "/set-location" : "/");
    } catch (error) {
      Toastify({
        text: typeof error === "string" ? error : "Google login failed",
        duration: 3000,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
          background: "#FF0000",
        },
      }).showToast();
    }
  };
  return (
    <div className="min-h-screen bg-(--coastal-bg) flex flex-col items-center justify-center px-4">
      <img
        src={enviroRiskLogo}
        alt="EnviroRisk Logo"
        className="w-70 max-w-full object-contain"
      />

      <form onSubmit={handleSubmit}>
        <fieldset className="fieldset w-xs rounded-box border border-(--coastal-border) bg-(--coastal-surface) p-4 shadow-sm">
          <h1 className="mb-3 text-center text-lg font-semibold text-(--coastal-text)">
            Login
          </h1>
          <label className="label">Email</label>
          <input
            type="email"
            className="input border-(--coastal-border) bg-white focus:border-(--coastal-primary) focus:outline-none"
            placeholder="Email"
            onChange={(e) => {
              setEmail(e.target.value);
            }}
          />
          <label className="label">Password</label>
          <input
            type="password"
            className="input border-(--coastal-border) bg-white focus:border-(--coastal-primary) focus:outline-none"
            placeholder="Password"
            onChange={(e) => {
              setPassword(e.target.value);
            }}
          />
          <button className="mt-4 rounded-md bg-(--coastal-primary) px-4 py-2 text-sm font-semibold text-white transition hover:bg-(--coastal-primary-strong)">
            {loading ? "Loading..." : "Login"}
          </button>
          <div className="mt-3 flex items-center justify-center">
            <GoogleLogin onSuccess={handleGoogleLogin} />
          </div>
        </fieldset>
      </form>

      <div className="mt-4">
        <h1>
          Don't have account?{" "}
          <NavLink to="/register">
            <span className="text-(--coastal-primary)">Create an account</span>{" "}
          </NavLink>
        </h1>
      </div>
    </div>
  );
}
