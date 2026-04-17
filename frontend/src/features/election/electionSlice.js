import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../utils/api";

export const fetchElections    = createAsyncThunk("election/fetchAll",    async (_, { rejectWithValue }) => { try { return (await API.get("/elections")).data; }                catch (e) { return rejectWithValue(e.response?.data?.message); } });
export const fetchActive       = createAsyncThunk("election/fetchActive", async (_, { rejectWithValue }) => { try { return (await API.get("/elections/active")).data; }        catch (e) { return rejectWithValue(e.response?.data?.message); } });
export const fetchResults      = createAsyncThunk("election/results",     async (id, { rejectWithValue }) => { try { return (await API.get(`/elections/${id}/results`)).data; } catch (e) { return rejectWithValue(e.response?.data?.message); } });
export const fetchCandidates   = createAsyncThunk("election/candidates",  async (id, { rejectWithValue }) => { try { return (await API.get(`/candidates?election=${id}`)).data; } catch (e) { return rejectWithValue(e.response?.data?.message); } });
export const castVote          = createAsyncThunk("election/castVote",    async (data, { rejectWithValue }) => { try { return (await API.post("/vote/cast", data)).data; }     catch (e) { return rejectWithValue(e.response?.data?.message); } });
export const fetchVoteStatus   = createAsyncThunk("election/voteStatus",  async (id, { rejectWithValue }) => { try { return (await API.get(`/vote/status?electionId=${id}`)).data; } catch (e) { return rejectWithValue(e.response?.data?.message); } });

const electionSlice = createSlice({
  name: "election",
  initialState: {
    elections:   [],
    active:      null,
    candidates:  [],
    results:     null,
    hasVoted:    false,
    voteSuccess: false,
    loading:     false,
    error:       null,
  },
  reducers: {
    clearError:      (s) => { s.error = null; },
    clearVoteSuccess:(s) => { s.voteSuccess = false; },
  },
  extraReducers: (b) => {
    b
      .addCase(fetchElections.fulfilled,  (s, a) => { s.elections  = a.payload.elections; })
      .addCase(fetchActive.fulfilled,     (s, a) => { s.active     = a.payload.election; })
      .addCase(fetchActive.rejected,      (s)    => { s.active     = null; })
      .addCase(fetchCandidates.fulfilled, (s, a) => { s.candidates = a.payload.candidates; })
      .addCase(fetchResults.fulfilled,    (s, a) => { s.results    = a.payload.results; })
      .addCase(fetchVoteStatus.fulfilled, (s, a) => { s.hasVoted   = a.payload.hasVoted; })

      .addCase(castVote.pending,   (s)    => { s.loading = true;  s.error = null; })
      .addCase(castVote.fulfilled, (s)    => { s.loading = false; s.voteSuccess = true; s.hasVoted = true; })
      .addCase(castVote.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { clearError, clearVoteSuccess } = electionSlice.actions;
export default electionSlice.reducer;
