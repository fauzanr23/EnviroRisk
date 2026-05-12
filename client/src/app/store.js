import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import homeReducer from "../features/home/homeSlice";
import profileReducer from "../features/profile/profileSlice";
import dengueReducer from "../features/dengue/dengueSlice";
import recommendationsReducer from "../features/recommendations/recommendationsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    home: homeReducer,
    profile: profileReducer,
    dengue: dengueReducer,
    recommendations: recommendationsReducer,
  },
});
