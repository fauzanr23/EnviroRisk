import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { url } from "../../constants/url";

const getTokenFromState = (getState) => {
  return getState().auth.accessToken || localStorage.getItem("access_token");
};

export const fetchHomeAsync = createAsyncThunk(
  "home/fetchHomeAsync",
  async (_, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      const { data } = await axios.get(`${url}/home`, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load home dashboard");
    }
  },
);

const homeSlice = createSlice({
  name: "home",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHomeAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchHomeAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default homeSlice.reducer;
