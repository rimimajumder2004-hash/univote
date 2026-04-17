import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchActive, fetchCandidates, fetchVoteStatus, castVote, clearVoteSuccess } from "../features/election/electionSlice";
import { getMe } from "../features/auth/authSlice";
import { PageLoader, Spinner } from "../components/common/Loader";
import CountdownTimer from "../components/common/CountdownTimer";
import toast from "react-hot-toast";

export default function VotePage() {
  const [selected, setSelected] = useState(null);
  const [modal, setModal]       = useState(false);
  const [params]  = useSearchParams();
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const { active, candidates, hasVoted, voteSuccess, loading, error } = useSelector((s) => s.election);
  const { user } = useSelector((s) => s.auth);

  const electionId = params.get("id") || active?._id;

  useEffect(() => {
    dispatch(fetchActive());
  }, []);

  useEffect(() => {
    if (electionId) {
      dispatch(fetchCandidates(electionId));
      dispatch(fetchVoteStatus(electionId));
    }
  }, [electionId]);

  useEffect(() => {
    if (voteSuccess) {
      toast.success("🎉 Vote cast successfully!");
      dispatch(clearVoteSuccess());
      dispatch(getMe());
      navigate("/results/" + electionId);
    }
  }, [voteSuccess]);

  useEffect(() => { if (error) toast.error(error); }, [error]);

  if (!active && !loading) return (
    <div className="page text-center" style={{ paddingTop:80 }}>
      <div style={{ fontSize:64, marginBottom:16 }}>🗳️</div>
      <h2 style={{ fontWeight:800 }}>No Active Election</h2>
      <p className="text-muted mt-8 mb-16">There are no ongoing elections right now.</p>
      <Link to="/elections" className="btn btn-primary">View All Elections</Link>
    </div>
  );

  if (loading && !candidates.length) return <PageLoader text="Loading candidates..." />;

  if (hasVoted) return (
    <div className="page text-center" style={{ paddingTop:80 }}>
      <div style={{ fontSize:64 }}>✅</div>
      <h2 style={{ fontWeight:800, marginTop:16 }}>Already Voted</h2>
      <p className="text-muted mt-8 mb-16">You have already cast your vote in this election.</p>
      <Link to={`/results/${electionId}`} className="btn btn-primary">View Live Results →</Link>
    </div>
  );

  const totalVotes = candidates.reduce((a, c) => a + c.voteCount, 0);
  const pickedName = selected === "nota" ? "NOTA" : candidates.find((c) => c._id === selected)?.name;

  const handleVote = async () => {
    const res = await dispatch(castVote({ candidateId: selected, electionId }));
    if (castVote.rejected.match(res)) toast.error(res.payload);
    setModal(false);
  };

  return (
    <div className="page">
      {/* Election header */}
      {active && (
        <div className="card mb-16" style={{ background:"linear-gradient(135deg,#1e2130,#252840)" }}>
          <div className="flex-between" style={{ flexWrap:"wrap", gap:12 }}>
            <div>
              <span className="badge badge-success" style={{ marginBottom:8 }}>🟢 Live Election</span>
              <h2 style={{ fontWeight:800, fontSize:20, marginTop:4 }}>{active.title}</h2>
              <p className="text-muted mt-8" style={{ fontSize:13 }}>{candidates.length} candidates · {active.totalVotesCast || 0} votes cast</p>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:12, color:"#64748b", marginBottom:4 }}>Time Remaining</div>
              <CountdownTimer endTime={active.endTime} onExpire={() => navigate("/results/" + electionId)} />
            </div>
          </div>
        </div>
      )}

      <h3 style={{ fontWeight:700, marginBottom:16 }}>Choose a Candidate</h3>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))", gap:16 }}>
        {candidates.map((c) => {
          const pct = totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(1) : 0;
          const isSelected = selected === c._id;
          return (
            <div key={c._id} onClick={() => setSelected(c._id)}
              style={{ background: isSelected ? "#252840" : "#1e2130", border:`2px solid ${isSelected ? "#6366f1" : "#2a2d3e"}`, borderRadius:14, padding:20, cursor:"pointer", transition:"all .18s" }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
                <div style={{ width:48, height:48, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{c.symbol}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:700, fontSize:15 }}>{c.name}</div>
                  <div style={{ color:"#94a3b8", fontSize:12 }}>{c.position}</div>
                  <div style={{ color:"#64748b", fontSize:11 }}>{c.department} · Year {c.year}</div>
                </div>
                {isSelected && <div style={{ color:"#6366f1", fontSize:20, fontWeight:900 }}>✓</div>}
              </div>

              {c.manifesto && (
                <p style={{ color:"#94a3b8", fontSize:12, lineHeight:1.5, marginBottom:12, borderLeft:"2px solid #2a2d3e", paddingLeft:10 }}>
                  {c.manifesto.slice(0, 100)}{c.manifesto.length > 100 ? "…" : ""}
                </p>
              )}

              <div className="flex-between" style={{ fontSize:12, color:"#64748b" }}>
                <span>{c.voteCount} votes</span>
                <span style={{ color:"#6366f1", fontWeight:700 }}>{pct}%</span>
              </div>
              <div style={{ background:"#2a2d3e", borderRadius:4, height:4, marginTop:6 }}>
                <div style={{ background:"#6366f1", height:"100%", borderRadius:4, width:`${pct}%`, transition:"width .5s" }} />
              </div>
            </div>
          );
        })}

        {/* NOTA card */}
        <div onClick={() => setSelected("nota")}
          style={{ background: selected === "nota" ? "#252840" : "#1e2130", border:`2px solid ${selected === "nota" ? "#ef4444" : "#2a2d3e"}`, borderRadius:14, padding:20, cursor:"pointer", transition:"all .18s", display:"flex", alignItems:"center", gap:14 }}>
          <div style={{ fontSize:36 }}>🚫</div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700 }}>NOTA</div>
            <div style={{ color:"#94a3b8", fontSize:12 }}>None of the Above</div>
          </div>
          {selected === "nota" && <div style={{ color:"#ef4444", fontSize:20, fontWeight:900 }}>✓</div>}
        </div>
      </div>

      {/* Cast vote button */}
      <div style={{ display:"flex", justifyContent:"center", marginTop:32 }}>
        <button className="btn btn-primary btn-lg" disabled={!selected || loading} onClick={() => setModal(true)}>
          🗳️ Cast My Vote
        </button>
      </div>

      {/* Confirm modal */}
      {modal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:16 }}>
          <div className="card fade-up" style={{ maxWidth:400, width:"100%", textAlign:"center" }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🗳️</div>
            <h3 style={{ fontWeight:800, fontSize:19, marginBottom:8 }}>Confirm Your Vote</h3>
            <p className="text-muted" style={{ fontSize:14, marginBottom:20 }}>You are about to vote for:</p>
            <div style={{ background:"#252840", border:"1px solid #2a2d3e", borderRadius:10, padding:16, marginBottom:20 }}>
              <div style={{ fontWeight:800, fontSize:20 }}>{pickedName}</div>
            </div>
            <p style={{ color:"#f59e0b", fontSize:13, marginBottom:24 }}>⚠️ This cannot be undone. You can only vote once.</p>
            <div style={{ display:"flex", gap:12 }}>
              <button className="btn btn-ghost" style={{ flex:1 }} onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex:1 }} onClick={handleVote} disabled={loading}>
                {loading ? <Spinner /> : "Confirm ✓"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
