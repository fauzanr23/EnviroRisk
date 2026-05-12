import { useEffect, useMemo, useState } from "react";
import Toastify from "toastify-js";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fullName as formatFullName } from "../helpers/fullName";
import {
  fetchProfilePageDataAsync,
  updateProfileAsync,
} from "../features/profile/profileSlice";

export default function Profile() {
  const dispatch = useDispatch();
  const {
    profile,
    latestDengue,
    latestRecommendation,
    loading,
    editLoading,
    error,
  } = useSelector((state) => state.profile);

  const [openEditModal, setOpenEditModal] = useState(false);
  const [toastError, setToastError] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    dispatch(fetchProfilePageDataAsync());
  }, [dispatch]);

  useEffect(() => {
    if (!error || error === toastError) return;

    Toastify({
      text: error,
      duration: 3000,
      close: true,
      gravity: "top",
      position: "center",
      stopOnFocus: true,
      style: {
        background: "#FF0000",
      },
    }).showToast();

    setToastError(error);
  }, [error, toastError]);

  const name = useMemo(() => {
    const firstName = profile?.firstName || "";
    const lastName = profile?.lastName || "";
    const parsedName = formatFullName(firstName, lastName).trim();
    return parsedName || "-";
  }, [profile]);

  const location = useMemo(() => {
    const city = profile?.Location?.city || "-";
    const state = profile?.Location?.state || "-";
    if (city === "-" && state === "-") return "-";
    return `${city}, ${state}`;
  }, [profile]);

  const handleOpenEditModal = () => {
    setForm({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      email: profile?.email || "",
      password: "",
    });
    setOpenEditModal(true);
  };

  const handleChange = (e) => {
    const { name: field, value } = e.target;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        updateProfileAsync({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
        }),
      ).unwrap();

      await dispatch(fetchProfilePageDataAsync()).unwrap();
      setOpenEditModal(false);

      Toastify({
        text: "Profile updated successfully",
        duration: 2500,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
          background: "#0F766E",
        },
      }).showToast();
    } catch (err) {
      Toastify({
        text: typeof err === "string" ? err : "Failed to update profile",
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

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-lg bg-teal-50" />
          <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="mt-6 h-56 animate-pulse rounded-lg bg-teal-50" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-(--coastal-text)">Profile</h2>
          <div className="mt-4 space-y-2 text-(--coastal-text)">
            <p>
              <span className="font-medium">Name:</span> {name}
            </p>
            <p>
              <span className="font-medium">Email:</span> {profile?.email || "-"}
            </p>
            <p>
              <span className="font-medium">Location:</span> {location}
            </p>
          </div>

          <button
            type="button"
            className="mt-5 btn border-0 bg-(--coastal-primary) text-white hover:bg-(--coastal-primary-strong)"
            onClick={handleOpenEditModal}
          >
            Edit
          </button>
        </section>

        <section className="rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-(--coastal-text)">Dengue Overview</h2>

          <div className="mt-4 overflow-x-auto">
            <table className="table table-zebra text-center">
              <thead>
                <tr>
                  <th className="text-center">No</th>
                  <th className="text-center">Cases</th>
                  <th className="text-center">Date</th>
                </tr>
              </thead>
              <tbody>
                {latestDengue.length === 0 && (
                  <tr>
                    <td colSpan="3" className="text-center text-(--coastal-muted)">
                      No data available
                    </td>
                  </tr>
                )}

                {latestDengue.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.cases}</td>
                    <td>{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-start">
            <Link
              to="/dengue"
              className="btn border-0 bg-(--coastal-primary) text-white hover:bg-(--coastal-primary-strong)"
            >
              See Detail
            </Link>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-(--coastal-text)">Latest Recommendation</h2>
        {latestRecommendation ? (
          <div className="mt-4 space-y-2 text-(--coastal-text)">
            <p>
              <span className="font-medium">Generated Date:</span>{" "}
              {new Date(latestRecommendation.createdAt).toLocaleString()}
            </p>
            <p>
              <span className="font-medium">Risk Score:</span> {latestRecommendation.riskScore}
            </p>
            <p>
              <span className="font-medium">Risk Level:</span> {latestRecommendation.riskLevel}
            </p>
            <p>
              <span className="font-medium">Action Type:</span> {latestRecommendation.actionType}
            </p>
            <p>
              <span className="font-medium">Description:</span> {latestRecommendation.description}
            </p>
          </div>
        ) : (
          <p className="mt-4 text-(--coastal-muted)">No recommendation available.</p>
        )}
      </section>

      {openEditModal && (
        <dialog className="modal modal-open">
          <div className="modal-box border border-(--coastal-border) bg-(--coastal-surface)">
            <h3 className="mb-4 text-lg font-semibold text-(--coastal-text)">Edit Profile</h3>
            <form className="space-y-4" onSubmit={handleEditSubmit}>
              <div>
                <label className="mb-1 block text-sm font-medium text-(--coastal-text)">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  className="input input-bordered w-full"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-(--coastal-text)">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  className="input input-bordered w-full"
                  value={form.lastName}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-(--coastal-text)">Email</label>
                <input
                  type="email"
                  name="email"
                  className="input input-bordered w-full"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-(--coastal-text)">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  className="input input-bordered w-full"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Leave empty to keep current password"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="btn btn-outline border-(--coastal-border) text-(--coastal-text)"
                  onClick={() => setOpenEditModal(false)}
                  disabled={editLoading}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn border-0 bg-(--coastal-primary) text-white hover:bg-(--coastal-primary-strong)"
                  disabled={editLoading}
                >
                  {editLoading ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
          <button
            type="button"
            className="modal-backdrop"
            onClick={() => setOpenEditModal(false)}
            aria-label="Close modal"
          />
        </dialog>
      )}
    </div>
  );
}
