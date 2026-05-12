import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import axios from "axios";
import { url } from "../constants/url";
import Toastify from "toastify-js";
import Swal from "sweetalert2";

export default function Register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [locations, setLocations] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [LocationId, setLocationId] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const { data } = await axios.get(`${url}/locations`);
        setLocations(data);
      } catch (error) {
        Toastify({
          text: error.response?.data?.message || "Failed to load locations",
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

    fetchLocations();
  }, []);

  const stateOptions = useMemo(() => {
    return [...new Set(locations.map((location) => location.state))].sort(
      (a, b) => a.localeCompare(b),
    );
  }, [locations]);

  const cityOptions = useMemo(() => {
    return locations
      .filter((location) => location.state === selectedState)
      .sort((a, b) => a.city.localeCompare(b.city));
  }, [locations, selectedState]);

  const selectedLocation = useMemo(() => {
    return locations.find((location) => location.id === Number(LocationId));
  }, [locations, LocationId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!LocationId) {
      Toastify({
        text: "Please select a city",
        duration: 3000,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
          background: "#FF0000",
        },
      }).showToast();
      return;
    }

    const stateName = selectedLocation?.state || selectedState;
    const cityName = selectedLocation?.city;

    const result = await Swal.fire({
      title: "Confirm your location",
      text: `${stateName} - ${cityName}\nYou cannot change your location after confirming.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Confirm",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#0F766E",
      cancelButtonColor: "#64748B",
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      await axios.post(
        `${url}/register`,
        {
          firstName,
          lastName,
          email,
          password,
          LocationId: Number(LocationId),
        },
      );

      navigate("/login");
    } catch (error) {
      Toastify({
        text: error.response?.data?.message,
        duration: 3000,
        close: true,
        gravity: "top", // `top` or `bottom`
        position: "center", // `left`, `center` or `right`
        stopOnFocus: true, // Prevents dismissing of toast on hover
        style: {
          background: "#FF0000",
        },
      }).showToast();
    }
  };
  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="space-y-12 m-10">
          <div className="rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-6 shadow-sm">
            <div>
              <h1 className="text-4xl font-semibold text-(--coastal-text) flex justify-center">
                Register
              </h1>
            </div>
            <h2 className="text-base/7 font-semibold text-(--coastal-text)">
              Personal Information
            </h2>
            <h4 className="font-extralight text-(--coastal-muted)">*required field</h4>
            <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <label
                  htmlFor="firstName"
                  className="block text-sm/6 font-medium text-(--coastal-text)"
                >
                  First Name*
                </label>
                <div className="mt-2">
                  <input
                    id="firstName"
                    type="text"
                    required
                    onChange={(e) => {
                      setFirstName(e.target.value);
                    }}
                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-(--coastal-text) outline-1 -outline-offset-1 outline-(--coastal-border) placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-(--coastal-primary) sm:text-sm/6"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="lastName"
                  className="block text-sm/6 font-medium text-(--coastal-text)"
                >
                  Last Name
                </label>
                <div className="mt-2">
                  <input
                    id="lastName"
                    type="text"
                    onChange={(e) => {
                      setLastName(e.target.value);
                    }}
                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-(--coastal-text) outline-1 -outline-offset-1 outline-(--coastal-border) placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-(--coastal-primary) sm:text-sm/6"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="email"
                  className="block text-sm/6 font-medium text-(--coastal-text)"
                >
                  Email Address*
                </label>
                <div className="mt-2">
                  <input
                    id="email"
                    type="email"
                    required
                    onChange={(e) => {
                      setEmail(e.target.value);
                    }}
                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-(--coastal-text) outline-1 -outline-offset-1 outline-(--coastal-border) placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-(--coastal-primary) sm:text-sm/6"
                  />
                </div>
              </div>
              <div className="sm:col-span-3">
                <label
                  htmlFor="password"
                  className="block text-sm/6 font-medium text-(--coastal-text)"
                >
                  Password*
                </label>
                <div className="mt-2">
                  <input
                    id="password"
                    type="password"
                    required
                    onChange={(e) => {
                      setPassword(e.target.value);
                    }}
                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-(--coastal-text) outline-1 -outline-offset-1 outline-(--coastal-border) placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-(--coastal-primary) sm:text-sm/6"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="state"
                  className="block text-sm/6 font-medium text-(--coastal-text)"
                >
                  State*
                </label>
                <div className="mt-2">
                  <select
                    id="state"
                    required
                    value={selectedState}
                    onChange={(e) => {
                      setSelectedState(e.target.value);
                      setLocationId("");
                    }}
                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-(--coastal-text) outline-1 -outline-offset-1 outline-(--coastal-border) placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-(--coastal-primary) sm:text-sm/6"
                  >
                    <option value="" disabled>
                      Select state
                    </option>
                    {stateOptions.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="city"
                  className="block text-sm/6 font-medium text-(--coastal-text)"
                >
                  City*
                </label>
                <div className="mt-2">
                  <select
                    id="city"
                    required
                    disabled={!selectedState}
                    value={LocationId}
                    onChange={(e) => {
                      setLocationId(e.target.value);
                    }}
                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-(--coastal-text) outline-1 -outline-offset-1 outline-(--coastal-border) placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-(--coastal-primary) sm:text-sm/6 disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    <option value="" disabled>
                      {selectedState ? "Select city" : "Select state first"}
                    </option>
                    {cityOptions.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between gap-x-6">
              <p className="text-sm text-(--coastal-secondary)">
                Have an account?{" "}
                <NavLink to="/login" className="font-semibold text-(--coastal-primary) hover:text-(--coastal-primary-strong)">
                  Login
                </NavLink>
              </p>
              <button
                type="submit"
                className="rounded-md bg-(--coastal-primary) px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-(--coastal-primary-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--coastal-primary) cursor-pointer"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
