import "toastify-js/src/toastify.css";
import { Routes, Route } from "react-router";
import Login from "./views/Login";
import Register from "./views/Register";
import Home from "./views/Home";
import SetLocation from "./views/SetLocation";
import Profile from "./views/Profile";
import Dengue from "./views/Dengue";
import Recommendations from "./views/Recommendations";
import AuthLayout from "./layouts/AuthLayout";
import MainLayout from "./layouts/MainLayout";

function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Route>
      <Route element={<MainLayout />}>
        <Route path="/set-location" element={<SetLocation />} />
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dengue" element={<Dengue />} />
        <Route path="/recommendations" element={<Recommendations />} />
      </Route>
    </Routes>
  );
}

export default App;
