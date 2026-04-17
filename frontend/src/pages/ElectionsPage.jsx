import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchElections } from "../features/election/electionSlice";
import { PageLoader } from "../components/common/Loader";
import CountdownTimer from "../components/common/CountdownTimer";

const statusBadge = {
  active:   { label:"🟢 Live",     bg:"#22c55e15", color:"#22c55e", border:"#22c55e30" },
  upcoming: { label:"🟡 Upcoming", bg:"#f59e0b15", color:"#f59e0b", border:"#f59e0b30" },
  ended:    { label:"⚫ Ended",     bg:"#2a2d3e",   color:"#94a3b8", border:"#3a3d4e"   },
};

export default function ElectionsPage() {
  const dispatch = useDispatch();
  const { elections, loading } = useSelector((s) => s.election);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => { dispatch(fetchElections()); }, []);

  if (loading && !elections.length) return <PageLoader text="Loading elections..." />;

  return (
    <div className="page">
      <div className="flex-between mb-16" style={{ flexWrap:"wrap", gap:12 }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:800 }}>Elections</h1>
          <p className="text-muted mt-8" style={{ fontSize:14 }}>All college elections — past, present and upcoming</p>
        </div>
        {user?.role === "admin" && <Link to="/admin" className="btn btn-primary">+ Create Election</Link>}
      </div>

      {elections.length === 0 ? (
        <div className="card text-center" style={{ padding:"60px 24px" }}>
          <div style={{ fontSize:56, marginBottom:16 }}>🗳️</div>
          <h3 style={{ fontWeight:700, marginBottom:8 }}>No elections yet</h3>
          <p className="text-muted">The admin hasn't created any elections. Check back soon.</p>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:20 }}>
          {elections.map((el) => {
            const badge = statusBadge[el.status];
            return (
              <div key={el._id} className="card fade-up" style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {/* Badge + dept */}
                <div className="flex-between">
                  <span style={{ background:badge.bg, color:badge.color, border:`1px solid ${badge.border}`, padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:700 }}>{badge.label}</span>
                  <span style={{ fontSize:12, color:"#64748b" }}>{new Date(el.startTime).toLocaleDateString()}</span>
                </div>

                {/* Title */}
                <div>
                  <h3 style={{ fontWeight:800, fontSize:17, marginBottom:5 }}>{el.title}</h3>
                  {el.description && <p style={{ color:"#94a3b8", fontSize:13, lineHeight:1.5 }}>{el.description.slice(0,100)}{el.description.length>100?"…":""}</p>}
                </div>

                {/* Stats */}
                <div style={{ display:"flex", gap:16, fontSize:13, color:"#64748b" }}>
                  <span>🗳️ {el.totalVotesCast} votes</span>
                  <span>📅 Ends {new Date(el.endTime).toLocaleDateString()}</span>
                </div>

                {/* Countdown */}
                {el.status === "active" && (
                  <div style={{ background:"#1a1d27", padding:"10px 14px", borderRadius:8, border:"1px solid #2a2d3e" }}>
                    <div style={{ fontSize:11, color:"#64748b", marginBottom:3 }}>Time Remaining</div>
                    <CountdownTimer endTime={el.endTime} />
                  </div>
                )}

                {/* Actions */}
                <div style={{ display:"flex", gap:8, marginTop:"auto" }}>
                  {el.status === "active" && user?.isApproved === "approved" && (
                    <Link to={`/vote?id=${el._id}`} className="btn btn-primary" style={{ flex:1, padding:"9px 0" }}>🗳️ Vote Now</Link>
                  )}
                  <Link to={`/results/${el._id}`} className="btn btn-outline" style={{ flex:1, padding:"9px 0" }}>📊 Results</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
