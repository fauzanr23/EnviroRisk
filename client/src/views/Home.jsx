import { useEffect, useMemo, useState } from "react";
import Toastify from "toastify-js";
import { fullName as formatFullName } from "../helpers/fullName";
import { useDispatch, useSelector } from "react-redux";
import { fetchHomeAsync } from "../features/home/homeSlice";

export default function Home() {
  const [toastError, setToastError] = useState("");
  const dispatch = useDispatch();
  const { data: homeData, loading, error } = useSelector((state) => state.home);

  useEffect(() => {
    dispatch(fetchHomeAsync());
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

  const climateData = useMemo(() => {
    if (!homeData?.envData) return null;
    return Array.isArray(homeData.envData)
      ? homeData.envData[0]
      : homeData.envData;
  }, [homeData]);

  const userFullName = useMemo(() => {
    const firstName = homeData?.user?.firstName || "";
    const lastName = homeData?.user?.lastName || "";
    const name = formatFullName(firstName, lastName).trim();
    return name || "User";
  }, [homeData]);

  const getAqiColorClass = (aqi) => {
    if (aqi <= 50)
      return {
        bg: "bg-green-50",
        border: "border-green-300",
        text: "text-green-700",
      };
    if (aqi <= 100)
      return {
        bg: "bg-yellow-50",
        border: "border-yellow-300",
        text: "text-yellow-700",
      };
    if (aqi <= 150)
      return {
        bg: "bg-orange-50",
        border: "border-orange-300",
        text: "text-orange-700",
      };
    if (aqi <= 200)
      return {
        bg: "bg-red-50",
        border: "border-red-300",
        text: "text-red-700",
      };
    if (aqi <= 300)
      return {
        bg: "bg-purple-50",
        border: "border-purple-300",
        text: "text-purple-700",
      };
    return {
      bg: "bg-gray-900/5",
      border: "border-gray-700",
      text: "text-gray-900",
    };
  };

  const riskLevelColors = getAqiColorClass(climateData?.aqi ?? 0);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-6">
        <div className="h-8 w-64 animate-pulse rounded bg-teal-100" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-80 animate-pulse rounded-lg bg-teal-50" />
          <div className="h-80 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
    );
  }

  const metrics = [
    { label: "AQI", value: climateData?.aqi ?? "-" },
    {
      label: "Temperature",
      value:
        climateData?.temperature !== undefined
          ? `${climateData.temperature}°C`
          : "-",
    },
    {
      label: "Humidity",
      value:
        climateData?.humidity !== undefined ? `${climateData.humidity}%` : "-",
    },
    {
      label: "Heat Index",
      value:
        climateData?.heatIndex !== undefined
          ? `${climateData.heatIndex}°C`
          : "-",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl p-6">
      <h1 className="text-3xl font-semibold text-(--coastal-text)">
        Welcome {userFullName}!
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-5 shadow-sm">
          <p className="text-sm text-(--coastal-muted)">Current Location</p>
          <h2 className="mt-1 text-xl font-semibold text-(--coastal-text)">
            {homeData?.locations?.city || "-"},{" "}
            {homeData?.locations?.state || "-"}
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {metrics.map((item) => (
              <article
                key={item.label}
                className="rounded-md border border-(--coastal-border) bg-teal-50/60 p-4"
              >
                <p className="text-sm text-(--coastal-secondary)">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-(--coastal-primary-strong)">
                  {item.value}
                </p>
              </article>
            ))}
          </div>
        </section>

        <aside className="rounded-lg border border-(--coastal-border) bg-(--coastal-surface) p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-(--coastal-text)">
            Air Quality Guidance
          </h3>

          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-(--coastal-muted)">
                Risk Level
              </p>
              <div
                className={`mt-1 inline-block rounded-full ${riskLevelColors.bg} ${riskLevelColors.border} border px-3 py-1`}
              >
                <p className={`text-sm font-semibold ${riskLevelColors.text}`}>
                  {homeData?.recommendation?.riskLevel || "-"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-(--coastal-muted)">
                Action Type
              </p>
              <p className="mt-1 text-base font-medium text-(--coastal-text)">
                {homeData?.recommendation?.actionType || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-(--coastal-muted)">
                Description
              </p>
              <p className="mt-1 leading-6 text-(--coastal-secondary)">
                {homeData?.recommendation?.description || "-"}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
