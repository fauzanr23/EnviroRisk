import { useEffect, useState } from "react";
import Toastify from "toastify-js";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteRecommendationAsync,
  fetchRecommendationsAsync,
  generateRecommendationAsync,
  setRecommendationsFilter,
  setRecommendationsPage,
  setRecommendationsSort,
} from "../features/recommendations/recommendationsSlice";

export default function Recommendations() {
  const ROWS_PER_PAGE = 10;
  const dispatch = useDispatch();
  const {
    list: recommendations,
    loading,
    generating,
    currentPage,
    totalPages,
    totalData,
    riskLevelFilter,
    sort,
    error,
  } = useSelector((state) => state.recommendations);

  const [toastError, setToastError] = useState("");

  useEffect(() => {
    dispatch(fetchRecommendationsAsync());
  }, [dispatch, currentPage, sort, riskLevelFilter]);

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

  const handleGenerate = async () => {
    try {
      await dispatch(generateRecommendationAsync()).unwrap();
      await dispatch(fetchRecommendationsAsync({ page: 1 })).unwrap();

      Toastify({
        text: "Recommendation generated successfully",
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
        text: typeof err === "string" ? err : "Failed to generate recommendation",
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

  const handleDelete = async (id) => {
    try {
      const result = await Swal.fire({
        title: "Delete recommendation?",
        text: "This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
        cancelButtonText: "Back",
        confirmButtonColor: "#DC2626",
        cancelButtonColor: "#64748B",
      });

      if (!result.isConfirmed) return;

      await dispatch(deleteRecommendationAsync(id)).unwrap();
      await dispatch(fetchRecommendationsAsync()).unwrap();

      Toastify({
        text: "Recommendation deleted successfully",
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
        text: typeof err === "string" ? err : "Failed to delete recommendation",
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

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    dispatch(setRecommendationsPage(page));
  };

  const handleSortChange = (e) => {
    dispatch(setRecommendationsSort(e.target.value));
    dispatch(setRecommendationsPage(1));
  };

  const handleRiskFilterChange = (e) => {
    dispatch(setRecommendationsFilter(e.target.value));
    dispatch(setRecommendationsPage(1));
  };

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="whitespace-nowrap text-2xl font-semibold text-(--coastal-text)">
            Recommendations
          </h1>

          <select
            className="select select-bordered border-(--coastal-border) bg-(--coastal-surface)"
            value={riskLevelFilter}
            onChange={handleRiskFilterChange}
          >
            <option value="">Risk Level: All</option>
            <option value="low">Risk Level: Low</option>
            <option value="medium">Risk Level: Medium</option>
            <option value="high">Risk Level: High</option>
          </select>

          <select
            className="select select-bordered border-(--coastal-border) bg-(--coastal-surface)"
            value={sort}
            onChange={handleSortChange}
          >
            <option value="-createdAt">Generated Date (Newest First)</option>
            <option value="createdAt">Generated Date (Oldest First)</option>
            <option value="-riskScore">Risk Score (Highest First)</option>
            <option value="riskScore">Risk Score (Lowest First)</option>
          </select>
        </div>

        <button
          type="button"
          className="btn border-0 bg-(--coastal-primary) text-white hover:bg-(--coastal-primary-strong)"
          onClick={handleGenerate}
          disabled={generating}
        >
          {generating ? "Generating..." : "Generate Recommendation"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-(--coastal-border) bg-(--coastal-surface)">
        <table className="table table-zebra text-center">
          <thead>
            <tr>
              <th className="text-center">No</th>
              <th className="text-center">Generated Date</th>
              <th className="text-center">Risk Score</th>
              <th className="text-center">Risk Level</th>
              <th className="text-center">Action Type</th>
              <th className="text-center">Description</th>
              <th className="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {!loading && recommendations.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-(--coastal-muted)">
                  No data available
                </td>
              </tr>
            )}

            {recommendations.map((item, index) => (
              <tr key={item.id}>
                <td className="align-middle">{(currentPage - 1) * ROWS_PER_PAGE + index + 1}</td>
                <td className="align-middle">{new Date(item.createdAt).toLocaleString()}</td>
                <td className="align-middle">{item.riskScore}</td>
                <td className="align-middle">{item.riskLevel}</td>
                <td className="align-middle">{item.actionType}</td>
                <td className="align-middle text-left">{item.description}</td>
                <td className="align-middle">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm border-0 bg-red-600 text-white hover:bg-red-700"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-(--coastal-muted)">
          Showing {recommendations.length} of {totalData} data
        </p>

        <div className="join">
          <button
            type="button"
            className="join-item btn btn-sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1 || loading}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              className={`join-item btn btn-sm ${page === currentPage ? "bg-(--coastal-primary) text-white" : ""}`}
              onClick={() => goToPage(page)}
              disabled={loading}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            className="join-item btn btn-sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages || loading}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
