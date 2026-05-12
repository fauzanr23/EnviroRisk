import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { url } from "../../constants/url";

const getTokenFromState = (getState) => {
  return getState().auth.accessToken || localStorage.getItem("access_token");
};

export const fetchProfilePageDataAsync = createAsyncThunk(
  "profile/fetchProfilePageDataAsync",
  async (_, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      const [profileResponse, dengueResponse, recommendationResponse] = await Promise.all([
        axios.get(`${url}/profile`, {
          headers: {
            authorization: `Bearer ${accessToken}`,
          },
        }),
        axios.get(`${url}/dengue`, {
          params: {
            page: 1,
            limit: 5,
            sort: "-date",
          },
          headers: {
            authorization: `Bearer ${accessToken}`,
          },
        }),
        axios.get(`${url}/recommendations/latest`, {
          headers: {
            authorization: `Bearer ${accessToken}`,
          },
        }),
      ]);

      return {
        profile: profileResponse.data,
        latestDengue: dengueResponse.data?.data || [],
        latestRecommendation: recommendationResponse.data || null,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to load profile page");
    }
  },
);

export const updateProfileAsync = createAsyncThunk(
  "profile/updateProfileAsync",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const accessToken = getTokenFromState(getState);
      await axios.put(`${url}/profile`, payload, {
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });
      return true;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update profile");
    }
  },
);

const profileSlice = createSlice({
  name: "profile",
  initialState: {
    profile: null,
    latestDengue: [],
    latestRecommendation: null,
    loading: false,
    editLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfilePageDataAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfilePageDataAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload.profile;
        state.latestDengue = action.payload.latestDengue;
        state.latestRecommendation = action.payload.latestRecommendation;
      })
      .addCase(fetchProfilePageDataAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProfileAsync.pending, (state) => {
        state.editLoading = true;
      })
      .addCase(updateProfileAsync.fulfilled, (state) => {
        state.editLoading = false;
      })
      .addCase(updateProfileAsync.rejected, (state, action) => {
        state.editLoading = false;
        state.error = action.payload;
      });
  },
});

export default profileSlice.reducer;
