import { useState } from "react";
import Toastify from "toastify-js";
import { useDispatch } from "react-redux";
import {
  createDengueAsync,
  fetchDengueAsync,
  updateDengueAsync,
} from "../features/dengue/dengueSlice";

export default function DengueForm({ setOpenModal, selected, mode, id, fetchDengue }) {
  const [date, setDate] = useState(selected?.date || "");
  const [cases, setCases] = useState(selected?.cases ?? "");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        date,
        cases: Number(cases),
      };

      if (mode === "create") {
        await dispatch(createDengueAsync(payload)).unwrap();

        Toastify({
          text: "Dengue data added successfully",
          duration: 2500,
          close: true,
          gravity: "top",
          position: "center",
          stopOnFocus: true,
          style: {
            background: "#0F766E",
          },
        }).showToast();
      } else if (mode === "edit") {
        await dispatch(updateDengueAsync({ id, payload })).unwrap();

        Toastify({
          text: "Dengue data updated successfully",
          duration: 2500,
          close: true,
          gravity: "top",
          position: "center",
          stopOnFocus: true,
          style: {
            background: "#0F766E",
          },
        }).showToast();
      }

      setOpenModal(false);
      await dispatch(fetchDengueAsync()).unwrap();
      if (fetchDengue) {
        await fetchDengue();
      }
    } catch (error) {
      Toastify({
        text: typeof error === "string" ? error : "Failed to submit dengue data",
        duration: 3000,
        close: true,
        gravity: "top",
        position: "center",
        stopOnFocus: true,
        style: {
          background: "#FF0000",
        },
      }).showToast();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-(--coastal-text)">Date</label>
        <input
          type="date"
          className="input input-bordered w-full"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-(--coastal-text)">Cases</label>
        <input
          type="number"
          min="0"
          className="input input-bordered w-full"
          placeholder="Number of dengue cases"
          value={cases}
          onChange={(e) => setCases(e.target.value)}
          required
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          className="btn btn-outline border-(--coastal-border) text-(--coastal-text)"
          onClick={() => setOpenModal(false)}
          disabled={loading}
        >
          Back
        </button>
        <button
          type="submit"
          className="btn border-0 bg-(--coastal-primary) text-white hover:bg-(--coastal-primary-strong)"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
    </form>
  );
}
