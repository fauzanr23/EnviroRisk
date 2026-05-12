import { NavLink } from "react-router";

const menuItems = [
	{ label: "Home", to: "/" },
	{ label: "Profile", to: "/profile" },
	{ label: "Recommendations", to: "/recommendations" },
	{ label: "Dengue Data", to: "/dengue" },
];

export default function Sidebar({ isOpen, onClose }) {
	return (
		<>
			<div
				className={`fixed inset-0 z-40 bg-black/30 transition-opacity ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
				onClick={onClose}
			/>

			<aside
				className={`fixed left-0 top-0 z-50 h-full w-72 bg-(--coastal-surface) shadow-lg transition-transform ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
			>
				<div className="border-b border-(--coastal-border) px-5 py-4">
					<h2 className="text-base font-semibold text-(--coastal-text)">Menu</h2>
				</div>

				<nav className="flex flex-col p-3">
					{menuItems.map((item) => (
						<NavLink
							key={item.to}
							to={item.to}
							onClick={onClose}
							className={({ isActive }) =>
								`mb-1 rounded-md px-3 py-2 text-sm font-medium transition ${
									isActive
										? "border-l-4 border-(--coastal-primary) bg-teal-50 text-(--coastal-primary-strong)"
										: "border-l-4 border-transparent text-(--coastal-secondary) hover:bg-teal-50"
								}`
							}
							end={item.to === "/"}
						>
							{item.label}
						</NavLink>
					))}
				</nav>
			</aside>
		</>
	);
}
