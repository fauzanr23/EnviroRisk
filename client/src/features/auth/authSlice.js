import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { url } from "../../constants/url";

const getStoredToken = () => {
  const token = localStorage.getItem("access_token");
  if (!token || token === "undefined" || token === "null") return null;
  return token;
};

export const loginAsync = createAsyncThunk(
  "auth/loginAsync",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${url}/login`, { email, password });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  },
);

export const googleLoginAsync = createAsyncThunk(
  "auth/googleLoginAsync",
  async (credential, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(
        `${url}/google-login`,
        {},
        {
          headers: {
            access_token_google: credential,
          },
        },
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Google login failed");
    }
  },
);

const initialToken = getStoredToken();

const initialState = {
  accessToken: initialToken,
  isAuthenticated: Boolean(initialToken),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("email");
      state.accessToken = null;
      state.isAuthenticated = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload.access_token;
        state.isAuthenticated = true;
        localStorage.setItem("access_token", action.payload.access_token);
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(googleLoginAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(googleLoginAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload.access_token;
        state.isAuthenticated = true;
        localStorage.setItem("access_token", action.payload.access_token);
      })
      .addCase(googleLoginAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;
