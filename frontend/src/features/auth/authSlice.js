import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../utils/api";

const saved = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } })();

export const registerUser = createAsyncThunk("auth/register", async (data, { rejectWithValue }) => {
  try { return (await API.post("/auth/register", data)).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || "Registration failed"); }
});

export const loginUser = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
  try {
    const res = await API.post("/auth/login", data);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user",  JSON.stringify(res.data.user));
    return res.data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || "Login failed"); }
});

export const sendOTP = createAsyncThunk("auth/sendOTP", async (email, { rejectWithValue }) => {
  try { return (await API.post("/auth/send-otp", { email })).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || "Failed to send OTP"); }
});

export const verifyOTP = createAsyncThunk("auth/verifyOTP", async (data, { rejectWithValue }) => {
  try {
    const res = await API.post("/auth/verify-otp", data);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user",  JSON.stringify(res.data.user));
    return res.data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || "Invalid OTP"); }
});

export const getMe = createAsyncThunk("auth/getMe", async (_, { rejectWithValue }) => {
  try {
    const res = await API.get("/auth/me");
    localStorage.setItem("user", JSON.stringify(res.data.user));
    return res.data;
  } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user:            saved || null,
    token:           localStorage.getItem("token") || null,
    loading:         false,
    error:           null,
    otpSent:         false,
    registerSuccess: false,
  },
  reducers: {
    clearError:   (s) => { s.error = null; },
    clearFlags:   (s) => { s.otpSent = false; s.registerSuccess = false; },
  },
  extraReducers: (b) => {
    const load = (s)    => { s.loading = true;  s.error = null; };
    const fail = (s, a) => { s.loading = false; s.error = a.payload; };

    b
      .addCase(registerUser.pending,   load)
      .addCase(registerUser.fulfilled, (s) => { s.loading = false; s.registerSuccess = true; })
      .addCase(registerUser.rejected,  fail)

      .addCase(loginUser.pending,   load)
      .addCase(loginUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(loginUser.rejected,  fail)

      .addCase(sendOTP.pending,   load)
      .addCase(sendOTP.fulfilled, (s) => { s.loading = false; s.otpSent = true; })
      .addCase(sendOTP.rejected,  fail)

      .addCase(verifyOTP.pending,   load)
      .addCase(verifyOTP.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(verifyOTP.rejected,  fail)

      .addCase(getMe.fulfilled, (s, a) => { s.user = a.payload.user; })

      .addCase(logoutUser.fulfilled, (s) => { s.user = null; s.token = null; });
  },
});

export const { clearError, clearFlags } = authSlice.actions;
export default authSlice.reducer;
