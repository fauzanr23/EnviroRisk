import { useEffect, useState } from "react";
import Toastify from "toastify-js";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import DengueForm from "../components/DengueForm";
import {
  deleteDengueAsync,
  fetchDengueAsync,
  setDenguePage,
  setDengueSort,
} from "../features/dengue/dengueSlice";

export default function Dengue() {
  const ROWS_PER_PAGE = 10;
  const dispatch = useDispatch();
  const {
    list: dengueData,
    loading,
    currentPage,
    totalPages,
    totalData,
    sort,
    error,
  } = useSelector((state) => state.dengue);

  const [openModal, setOpenModal] = useState(false);
  const [mode, setMode] = useState("create");
  const [selected, setSelected] = useState(null);
  const [toastError, setToastError] = useState("");

  useEffect(() => {
    dispatch(fetchDengueAsync());
  }, [dispatch, currentPage, sort]);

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

  const fetchDengue = async () => {
    await dispatch(fetchDengueAsync()).unwrap();
  };

  const handleDelete = async (id) => {
    try {
      const result = await Swal.fire({
        title: "Delete dengue data?",
        text: "This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
        cancelButtonText: "Back",
        confirmButtonColor: "#DC2626",
        cancelButtonColor: "#64748B",
      });

      if (!result.isConfirmed) return;

      await dispatch(deleteDengueAsync(id)).unwrap();
      await dispatch(fetchDengueAsync()).unwrap();

      Toastify({
        text: "Dengue data deleted successfully",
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
        text: typeof err === "string" ? err : "Failed to delete dengue data",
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

  const openCreateModal = () => {
    setMode("create");
    setSelected(null);
    setOpenModal(true);
  };

  const openEditModal = (item) => {
    setMode("edit");
    setSelected(item);
    setOpenModal(true);
  };

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    dispatch(setDenguePage(page));
  };

  const handleSortChange = (e) => {
    dispatch(setDengueSort(e.target.value));
    dispatch(setDenguePage(1));
  };

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="whitespace-nowrap text-2xl font-semibold text-(--coastal-text)">Dengue Data</h1>
          <select
            className="select select-bordered border-(--coastal-border) bg-(--coastal-surface)"
            value={sort}
            onChange={handleSortChange}
          >
            <option value="-date">Date (Newest First)</option>
            <option value="date">Date (Oldest First)</option>
            <option value="-cases">Cases (Highest First)</option>
            <option value="cases">Cases (Lowest First)</option>
          </select>
        </div>
        <button
          type="button"
          className="btn border-0 bg-(--coastal-primary) text-white hover:bg-(--coastal-primary-strong)"
          onClick={openCreateModal}
        >
          Add
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-(--coastal-border) bg-(--coastal-surface)">
        <table className="table table-zebra text-center">
          <thead>
            <tr>
              <th className="text-center">No</th>
              <th className="text-center">Cases</th>
              <th className="text-center">Date</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && dengueData.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center text-(--coastal-muted)">
                  No data available
                </td>
              </tr>
            )}

            {dengueData.map((item, index) => (
              <tr key={item.id}>
                <td className="align-middle">{(currentPage - 1) * ROWS_PER_PAGE + index + 1}</td>
                <td className="align-middle">{item.cases}</td>
                <td className="align-middle">{item.date}</td>
                <td className="align-middle">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm border-0 bg-amber-500 text-white hover:bg-amber-600"
                      onClick={() => openEditModal(item)}
                    >
                      Edit
                    </button>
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
          Showing {dengueData.length} of {totalData} data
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

      {openModal && (
        <dialog className="modal modal-open">
          <div className="modal-box border border-(--coastal-border) bg-(--coastal-surface)">
            <h3 className="mb-4 text-lg font-semibold text-(--coastal-text)">
              {mode === "create" ? "Add Dengue Data" : "Edit Dengue Data"}
            </h3>
            <DengueForm
              setOpenModal={setOpenModal}
              selected={selected}
              mode={mode}
              id={selected?.id}
              fetchDengue={fetchDengue}
            />
          </div>
          <button
            type="button"
            className="modal-backdrop"
            onClick={() => setOpenModal(false)}
            aria-label="Close modal"
          />
        </dialog>
      )}
    </div>
  );
}
