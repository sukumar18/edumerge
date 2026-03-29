import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

// AUTH SLICE
const savedUser = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: savedUser, token: localStorage.getItem('token'), loading: false, error: null },
  reducers: {
    logout: state => { state.user = null; state.token = null; localStorage.removeItem('token'); localStorage.removeItem('user'); }
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending, s => { s.loading = true; s.error = null; })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export const login = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', creds);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  } catch (e) { return rejectWithValue(e.response?.data?.error || 'Login failed'); }
});
export const { logout } = authSlice.actions;

// MASTER SLICE
const masterSlice = createSlice({
  name: 'master',
  initialState: { institutions: [], campuses: [], departments: [], programs: [], academicYears: [], loading: false, error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchMasterData.fulfilled, (s, a) => { Object.assign(s, a.payload); s.loading = false; })
      .addCase(fetchMasterData.pending, s => { s.loading = true; })
      .addCase(fetchMasterData.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export const fetchMasterData = createAsyncThunk('master/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const [inst, camp, dept, prog, ay] = await Promise.all([
      api.get('/master/institutions'), api.get('/master/campuses'),
      api.get('/master/departments'), api.get('/master/programs'),
      api.get('/master/academic-years')
    ]);
    return { institutions: inst.data, campuses: camp.data, departments: dept.data, programs: prog.data, academicYears: ay.data };
  } catch (e) { return rejectWithValue(e.response?.data?.error || 'Fetch failed'); }
});

// APPLICANTS SLICE
const applicantsSlice = createSlice({
  name: 'applicants',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchApplicants.fulfilled, (s, a) => { s.list = a.payload; s.loading = false; })
      .addCase(fetchApplicants.pending, s => { s.loading = true; })
      .addCase(fetchApplicants.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export const fetchApplicants = createAsyncThunk('applicants/fetchAll', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/applicants'); return data; }
  catch (e) { return rejectWithValue(e.response?.data?.error || 'Fetch failed'); }
});

// ADMISSIONS SLICE
const admissionsSlice = createSlice({
  name: 'admissions',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchAdmissions.fulfilled, (s, a) => { s.list = a.payload; s.loading = false; })
      .addCase(fetchAdmissions.pending, s => { s.loading = true; })
      .addCase(fetchAdmissions.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export const fetchAdmissions = createAsyncThunk('admissions/fetchAll', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/admissions'); return data; }
  catch (e) { return rejectWithValue(e.response?.data?.error || 'Fetch failed'); }
});

// SEAT MATRIX SLICE
const seatMatrixSlice = createSlice({
  name: 'seatMatrix',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSeatMatrices.fulfilled, (s, a) => { s.list = a.payload; s.loading = false; })
      .addCase(fetchSeatMatrices.pending, s => { s.loading = true; })
      .addCase(fetchSeatMatrices.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  }
});
export const fetchSeatMatrices = createAsyncThunk('seatMatrix/fetchAll', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/seat-matrix'); return data; }
  catch (e) { return rejectWithValue(e.response?.data?.error || 'Fetch failed'); }
});

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    master: masterSlice.reducer,
    applicants: applicantsSlice.reducer,
    admissions: admissionsSlice.reducer,
    seatMatrix: seatMatrixSlice.reducer
  }
});

export default store;
