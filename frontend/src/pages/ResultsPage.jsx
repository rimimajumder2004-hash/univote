import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchResults, fetchElections } from "../features/election/electionSlice";
import { PageLoader } from "../components/common/Loader";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = ["#6366f1","#22c55e","#f59e0b","#8b5cf6","#ef4444","#0ea5e9"];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) return (
    <div style={{ background:"#1e2130", border:"1px solid #2a2d3e", borderRadius:8, padding:"10px 14px" }}>
      <p style={{ fontWeight:700, marginBottom:2 }}>{payload[0].payload.name}</p>
      <p style={{ color:"#6366f1", fontSize:13 }}>{payload[0].value} votes ({payload[0].payload.percent}%)</p>
    </div>
  );
  return null;
};

export default function ResultsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { results, elections, loading } = useSelector((s) => s.election);

  useEffect(() => { dispatch(fetchElections()); }, []);

  useEffect(() => {
    if (id) dispatch(fetchResults(id));
    else if (elections.length) dispatch(fetchResults(elections[0]._id));
  }, [id, elections]);

  if (loading && !results) return <PageLoader text="Loading results..." />;

  if (!results) return (
    <div className="page text-center" style={{ paddingTop:80 }}>
      <div style={{ fontSize:64 }}>📊</div>
      <h2 style={{ fontWeight:800, marginTop:16 }}>No Results Yet</h2>
      <p className="text-muted mt-8 mb-16">Results will appear once an election is created.</p>
      <Link to="/elections" className="btn btn-primary">View Elections</Link>
    </div>
  );

  const { election, candidates, totalVotes, winner } = results;
  const barData = candidates.map((c) => ({
    name: c.name.split(" ")[0],
    votes: c.voteCount,
    percent: c.percent,
  }));

  return (
    <div className="page">
      {/* Header */}
      <div className="flex-between mb-16" style={{ flexWrap:"wrap", gap:12 }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:800 }}>{election.title}</h1>
          <p className="text-muted mt-8" style={{ fontSize:14 }}>
            {election.status === "active" ? "🟢 Live Results" : election.status === "ended" ? "⚫ Final Results" : "🟡 Upcoming"}
          </p>
        </div>

        {/* Election switcher */}
        {elections.length > 1 && (
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {elections.map((el) => (
              <button key={el._id} onClick={() => navigate(`/results/${el._id}`)}
                style={{ padding:"5px 12px", borderRadius:20, fontSize:12, fontWeight:600, border:"1px solid #2a2d3e", cursor:"pointer", background: el._id === election._id ? "#6366f1" : "#1e2130", color: el._id === election._id ? "#fff" : "#94a3b8" }}>
                {el.title.slice(0,22)}{el.title.length>22?"…":""}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stats cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:14, marginBottom:24 }}>
        {[
          ["🗳️","Total Votes", totalVotes, "#6366f1"],
          ["👥","Candidates",  candidates.length, "#8b5cf6"],
          ["📊","Turnout",     election.totalVotesCast > 0 ? `${election.totalVotesCast}` : "0", "#22c55e"],
        ].map(([icon, label, val, color]) => (
          <div key={label} className="card text-center card-sm">
            <div style={{ fontSize:26 }}>{icon}</div>
            <div style={{ fontSize:26, fontWeight:800, color, margin:"4px 0" }}>{val}</div>
            <div style={{ fontSize:12, color:"#94a3b8" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Winner banner */}
      {election.status === "ended" && winner && (
        <div style={{ background:"linear-gradient(135deg,#f59e0b15,#d9770615)", border:"1px solid #f59e0b40", borderRadius:14, padding:24, marginBottom:24, textAlign:"center" }}>
          <div style={{ fontSize:44 }}>🏆</div>
          <div style={{ fontSize:12, color:"#f59e0b", fontWeight:700, marginTop:8, textTransform:"uppercase", letterSpacing:1 }}>Winner</div>
          <div style={{ fontSize:26, fontWeight:900, marginTop:4 }}>{winner.name}</div>
          <div style={{ color:"#94a3b8", fontSize:14, marginTop:4 }}>{winner.position} · {winner.voteCount} votes ({winner.percent}%)</div>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))", gap:20 }}>
        {/* Rankings */}
        <div className="card">
          <h3 style={{ fontWeight:700, marginBottom:18 }}>Candidate Rankings</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {candidates.map((c, i) => (
              <div key={c._id} style={{ background: i===0 && election.status==="ended" ? "#f59e0b10" : "#1a1d27", border:`1px solid ${i===0 && election.status==="ended" ? "#f59e0b30" : "#2a2d3e"}`, borderRadius:10, padding:"12px 14px" }}>
                <div className="flex-between" style={{ marginBottom:8 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:28, height:28, borderRadius:"50%", background: i===0?"#f59e0b":i===1?"#94a3b8":i===2?"#d97706":"#2a2d3e", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:12, flexShrink:0 }}>
                      {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                    </div>
                    <div>
                      <div style={{ fontWeight:700, fontSize:14 }}>{c.name}</div>
                      <div style={{ color:"#94a3b8", fontSize:12 }}>{c.position} · {c.department}</div>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontWeight:700, color: COLORS[i%COLORS.length], fontSize:15 }}>{c.percent}%</div>
                    <div style={{ fontSize:11, color:"#64748b" }}>{c.voteCount} votes</div>
                  </div>
                </div>
                <div style={{ background:"#2a2d3e", borderRadius:4, height:6 }}>
                  <div style={{ background: COLORS[i%COLORS.length], height:"100%", borderRadius:4, width:`${c.percent}%`, transition:"width 0.8s ease" }} />
                </div>
              </div>
            ))}

            {candidates.length === 0 && (
              <p className="text-muted text-center" style={{ padding:"24px 0" }}>No candidates added yet</p>
            )}
          </div>
        </div>

        {/* Bar chart */}
        {candidates.length > 0 && (
          <div className="card">
            <h3 style={{ fontWeight:700, marginBottom:18 }}>Vote Distribution</h3>
            {totalVotes === 0 ? (
              <div className="text-center" style={{ padding:"40px 0" }}>
                <p className="text-muted" style={{ fontSize:14 }}>No votes cast yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData} margin={{ top:10, right:10, left:-20, bottom:0 }}>
                  <XAxis dataKey="name" tick={{ fill:"#94a3b8", fontSize:12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:"#94a3b8", fontSize:11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill:"#ffffff08" }} />
                  <Bar dataKey="votes" radius={[6,6,0,0]}>
                    {barData.map((_, i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        )}
      </div>

      {election.status === "active" && (
        <p style={{ textAlign:"center", color:"#64748b", fontSize:13, marginTop:20 }}>
          🔄 Results refresh when you reload the page
        </p>
      )}
    </div>
  );
}
