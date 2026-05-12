export default function Footer() {
	const currentYear = new Date().getFullYear();

	return (
		<footer className="border-t border-(--coastal-border) bg-(--coastal-surface) px-6 py-4">
			<div className="mx-auto max-w-7xl text-center text-sm text-(--coastal-muted)">
				EnviroRisk {currentYear}
			</div>
		</footer>
	);
}
