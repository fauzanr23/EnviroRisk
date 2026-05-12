import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { url } from "../../constants/url";

const ROWS_PER_PAGE = 10;

const getTokenFromState = (getState) => {
  return getState().auth.accessToken || localStorage.getItem("access_token");
};

export const fetchDengueAsync = createAsyncThunk(
  "dengue/fetchDengueAsync",
  async ({ page, sort } = {}, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const accessToken = getTokenFromState(getState);
      const currentPage = page ?? state.dengue.currentPage;
      const currentSort = sort ?? state.dengue.sort;

      const { data } = await axios.get(`${url}/dengue`, {
        params: {
          page: currentPage,
          limit: ROWS_PER_PAGE,
          sort: currentSort,
        },
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch dengue data");
    }
  },
);

export const createDengueAsync = createAsyncThunk(
  "dengue/createDengueAsync",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      const { data } = await axios.post(`${url}/dengue`, payload, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to submit dengue data");
    }
  },
);

export const updateDengueAsync = createAsyncThunk(
  "dengue/updateDengueAsync",
  async ({ id, payload }, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      const { data } = await axios.put(`${url}/dengue/${id}`, payload, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to submit dengue data");
    }
  },
);

export const deleteDengueAsync = createAsyncThunk(
  "dengue/deleteDengueAsync",
  async (id, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      await axios.delete(`${url}/dengue/${id}`, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete dengue data");
    }
  },
);

const dengueSlice = createSlice({
  name: "dengue",
  initialState: {
    list: [],
    loading: false,
    submitting: false,
    currentPage: 1,
    totalPages: 1,
    totalData: 0,
    dataPerPage: ROWS_PER_PAGE,
    sort: "-date",
    error: null,
  },
  reducers: {
    setDenguePage(state, action) {
      state.currentPage = action.payload;
    },
    setDengueSort(state, action) {
      state.sort = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDengueAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDengueAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload?.data || [];
        state.currentPage = action.payload?.page || 1;
        state.totalPages = action.payload?.totalPage || 1;
        state.totalData = action.payload?.totalData || 0;
        state.dataPerPage = action.payload?.dataPerPage || ROWS_PER_PAGE;
      })
      .addCase(fetchDengueAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createDengueAsync.pending, (state) => {
        state.submitting = true;
      })
      .addCase(createDengueAsync.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(createDengueAsync.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      .addCase(updateDengueAsync.pending, (state) => {
        state.submitting = true;
      })
      .addCase(updateDengueAsync.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(updateDengueAsync.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      .addCase(deleteDengueAsync.pending, (state) => {
        state.submitting = true;
      })
      .addCase(deleteDengueAsync.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(deleteDengueAsync.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      });
  },
});

export const { setDenguePage, setDengueSort } = dengueSlice.actions;

export default dengueSlice.reducer;
