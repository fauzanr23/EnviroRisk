import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { url } from "../../constants/url";

const ROWS_PER_PAGE = 10;

const getTokenFromState = (getState) => {
  return getState().auth.accessToken || localStorage.getItem("access_token");
};

export const fetchRecommendationsAsync = createAsyncThunk(
  "recommendations/fetchRecommendationsAsync",
  async ({ page, sort, filter } = {}, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const accessToken = getTokenFromState(getState);
      const currentPage = page ?? state.recommendations.currentPage;
      const currentSort = sort ?? state.recommendations.sort;
      const currentFilter = filter ?? state.recommendations.riskLevelFilter;

      const { data } = await axios.get(`${url}/recommendations/dengue`, {
        params: {
          page: currentPage,
          limit: ROWS_PER_PAGE,
          sort: currentSort,
          filter: currentFilter || undefined,
        },
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch recommendations");
    }
  },
);

export const generateRecommendationAsync = createAsyncThunk(
  "recommendations/generateRecommendationAsync",
  async (_, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      const { data } = await axios.post(
        `${url}/recommendations/generate`,
        {},
        {
          headers: {
            authorization: `Bearer ${accessToken}`,
          },
        },
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to generate recommendation");
    }
  },
);

export const deleteRecommendationAsync = createAsyncThunk(
  "recommendations/deleteRecommendationAsync",
  async (id, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      await axios.delete(`${url}/recommendations/${id}/delete`, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete recommendation");
    }
  },
);

export const fetchLatestRecommendationAsync = createAsyncThunk(
  "recommendations/fetchLatestRecommendationAsync",
  async (_, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      const { data } = await axios.get(`${url}/recommendations/latest`, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch latest recommendation");
    }
  },
);

const recommendationsSlice = createSlice({
  name: "recommendations",
  initialState: {
    list: [],
    latest: null,
    loading: false,
    generating: false,
    deleting: false,
    currentPage: 1,
    totalPages: 1,
    totalData: 0,
    dataPerPage: ROWS_PER_PAGE,
    riskLevelFilter: "",
    sort: "-createdAt",
    error: null,
  },
  reducers: {
    setRecommendationsPage(state, action) {
      state.currentPage = action.payload;
    },
    setRecommendationsSort(state, action) {
      state.sort = action.payload;
    },
    setRecommendationsFilter(state, action) {
      state.riskLevelFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecommendationsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecommendationsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload?.data || [];
        state.currentPage = action.payload?.page || 1;
        state.totalPages = action.payload?.totalPage || 1;
        state.totalData = action.payload?.totalData || 0;
        state.dataPerPage = action.payload?.dataPerPage || ROWS_PER_PAGE;
      })
      .addCase(fetchRecommendationsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchLatestRecommendationAsync.fulfilled, (state, action) => {
        state.latest = action.payload || null;
      })
      .addCase(generateRecommendationAsync.pending, (state) => {
        state.generating = true;
      })
      .addCase(generateRecommendationAsync.fulfilled, (state) => {
        state.generating = false;
      })
      .addCase(generateRecommendationAsync.rejected, (state, action) => {
        state.generating = false;
        state.error = action.payload;
      })
      .addCase(deleteRecommendationAsync.pending, (state) => {
        state.deleting = true;
      })
      .addCase(deleteRecommendationAsync.fulfilled, (state) => {
        state.deleting = false;
      })
      .addCase(deleteRecommendationAsync.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      });
  },
});

export const {
  setRecommendationsPage,
  setRecommendationsSort,
  setRecommendationsFilter,
} = recommendationsSlice.actions;

export default recommendationsSlice.reducer;
