import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import Toastify from "toastify-js";
import { url } from "../constants/url";
import Swal from "sweetalert2";
import { useSelector } from "react-redux";

export default function SetLocation() {
	const [locations, setLocations] = useState([]);
	const [selectedState, setSelectedState] = useState("");
	const [LocationId, setLocationId] = useState("");
	const navigate = useNavigate();
	const accessToken = useSelector((state) => state.auth.accessToken);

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
					style: { background: "#FF0000" },
				}).showToast();
			}
		};

		fetchLocations();
	}, []);

	const stateOptions = useMemo(() => {
		return [...new Set(locations.map((location) => location.state))].sort((a, b) =>
			a.localeCompare(b),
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
				style: { background: "#FF0000" },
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
			await axios.patch(
				`${url}/profile/set-location`,
				{ LocationId: Number(LocationId) },
				{
					headers: {
						authorization: `Bearer ${accessToken}`,
					},
				},
			);

			navigate("/");
		} catch (error) {
			Toastify({
				text: error.response?.data?.message || "Failed to update location",
				duration: 3000,
				close: true,
				gravity: "top",
				position: "center",
				stopOnFocus: true,
				style: { background: "#FF0000" },
			}).showToast();
		}
	};

	return (
		<div className="min-h-[70vh] flex items-center justify-center p-6">
			<form
				onSubmit={handleSubmit}
				className="w-full max-w-xl rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-6 shadow-sm"
			>
				<h1 className="text-2xl font-semibold text-(--coastal-text)">Set Location</h1>
				<p className="mt-1 text-sm text-(--coastal-muted)">
					Select your location to continue to Home.
				</p>

				<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label htmlFor="state" className="block text-sm font-medium text-(--coastal-text)">
							State*
						</label>
						<select
							id="state"
							required
							value={selectedState}
							onChange={(e) => {
								setSelectedState(e.target.value);
								setLocationId("");
							}}
							className="mt-2 block w-full rounded-md border border-(--coastal-border) bg-white px-3 py-2 text-sm text-(--coastal-text) focus:border-(--coastal-primary) focus:outline-none"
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

					<div>
						<label htmlFor="city" className="block text-sm font-medium text-(--coastal-text)">
							City*
						</label>
						<select
							id="city"
							required
							disabled={!selectedState}
							value={LocationId}
							onChange={(e) => setLocationId(e.target.value)}
							className="mt-2 block w-full rounded-md border border-(--coastal-border) bg-white px-3 py-2 text-sm text-(--coastal-text) focus:border-(--coastal-primary) focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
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

				<div className="mt-6 flex justify-end">
					<button
						type="submit"
						className="rounded-md bg-(--coastal-primary) px-4 py-2 text-sm font-semibold text-white hover:bg-(--coastal-primary-strong)"
					>
						Save Location
					</button>
				</div>
			</form>
		</div>
	);
}
