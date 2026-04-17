import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import API from "../utils/api";
import { Spinner } from "../components/common/Loader";
import toast from "react-hot-toast";

const DEPTS = ["Computer Science","Information Technology","Electronics","Mechanical","Civil","Chemical","MBA","BBA","BCom","Arts","Science"];

export default function AdminDashboard() {
  const { user } = useSelector((s) => s.auth);
  const [tab, setTab]           = useState("overview");
  const [dashboard, setDashboard] = useState(null);
  const [voters, setVoters]     = useState([]);
  const [elections, setElections] = useState([]);
  const [saving, setSaving]     = useState(false);

  const [eForm, setEForm] = useState({ title:"", description:"", startTime:"", endTime:"" });
  const [cForm, setCForm] = useState({ name:"", position:"", department:"", year:"", studentId:"", manifesto:"", symbol:"🌟", election:"" });

  const setE = (k) => (e) => setEForm((p) => ({ ...p, [k]: e.target.value }));
  const setC = (k) => (e) => setCForm((p) => ({ ...p, [k]: e.target.value }));

  const load = async () => {
    try {
      const [d, v, e] = await Promise.all([
        API.get("/admin/dashboard"),
        API.get("/admin/voters?status=pending"),
        API.get("/elections"),
      ]);
      setDashboard(d.data);
      setVoters(v.data.voters);
      setElections(e.data.elections);
    } catch { toast.error("Failed to load data"); }
  };

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    await API.patch(`/admin/voters/${id}/approve`);
    toast.success("Voter approved!"); load();
  };
  const reject = async (id) => {
    await API.patch(`/admin/voters/${id}/reject`);
    toast.success("Voter rejected"); load();
  };

  const createElection = async () => {
    if (!eForm.title || !eForm.startTime || !eForm.endTime) { toast.error("Fill all required fields"); return; }
    setSaving(true);
    try {
      await API.post("/elections", eForm);
      toast.success("Election created!");
      setEForm({ title:"", description:"", startTime:"", endTime:"" });
      load();
    } catch (e) { toast.error(e.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const addCandidate = async () => {
    if (!cForm.name || !cForm.position || !cForm.department || !cForm.year || !cForm.studentId || !cForm.election) {
      toast.error("Fill all required fields"); return;
    }
    setSaving(true);
    try {
      await API.post("/candidates", cForm);
      toast.success("Candidate added!");
      setCForm({ name:"", position:"", department:"", year:"", studentId:"", manifesto:"", symbol:"🌟", election:"" });
    } catch (e) { toast.error(e.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const startElection = async (id) => {
    await API.patch(`/elections/${id}/start`);
    toast.success("Election started!"); load();
  };
  const endElection = async (id) => {
    await API.patch(`/elections/${id}/end`);
    toast.success("Election ended!"); load();
  };
  const deleteElection = async (id) => {
    if (!confirm("Delete this election and all its candidates?")) return;
    await API.delete(`/elections/${id}`);
    toast.success("Deleted"); load();
  };
  const removeCandidate = async (id) => {
    await API.delete(`/candidates/${id}`);
    toast.success("Candidate removed"); load();
  };

  const inp = (props) => <input className="input" style={{ marginTop:4 }} {...props} />;
  const sel = (props, opts) => (
    <select className="input" style={{ marginTop:4 }} {...props}>
      <option value="">Select…</option>
      {opts.map((o) => <option key={o.v??o} value={o.v??o}>{o.l??o}</option>)}
    </select>
  );

  const statusBadge = (s) => {
    const map = { active:["badge-success","🟢 Live"], upcoming:["badge-warning","🟡 Upcoming"], ended:["badge-muted","⚫ Ended"] };
    const [cls, label] = map[s] || ["badge-muted", s];
    return <span className={`badge ${cls}`}>{label}</span>;
  };

  const tabs = [
    { key:"overview",   label:"📊 Overview"   },
    { key:"voters",     label:`👥 Voters ${dashboard?.stats?.pending > 0 ? `(${dashboard.stats.pending})` : ""}` },
    { key:"elections",  label:"🗳️ Elections"  },
    { key:"candidates", label:"👤 Candidates" },
  ];

  return (
    <div className="page">
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:26, fontWeight:800 }}>Admin Dashboard</h1>
        <p className="text-muted mt-8" style={{ fontSize:14 }}>Manage elections, voters and results</p>
      </div>

      {/* Tab bar */}
      <div style={{ display:"flex", gap:3, background:"#1a1d27", padding:4, borderRadius:10, border:"1px solid #2a2d3e", marginBottom:24, flexWrap:"wrap" }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ flex:1, minWidth:100, padding:"10px 0", border:"none", cursor:"pointer", fontWeight:600, fontSize:13, borderRadius:7, background: tab===t.key ? "#6366f1" : "transparent", color: tab===t.key ? "#fff" : "#94a3b8", transition:"all .15s" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {tab === "overview" && dashboard && (
        <div className="fade-up">
          {/* Stat cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:14, marginBottom:24 }}>
            {[
              ["👥","Total Voters",   dashboard.stats.totalVoters,    "#6366f1"],
              ["✅","Approved",        dashboard.stats.approved,        "#22c55e"],
              ["⏳","Pending",         dashboard.stats.pending,         "#f59e0b"],
              ["🗳️","Total Votes",    dashboard.stats.totalVotes,     "#8b5cf6"],
              ["📋","Elections",       dashboard.stats.totalElections, "#0ea5e9"],
            ].map(([icon, label, val, color]) => (
              <div key={label} className="card card-sm text-center">
                <div style={{ fontSize:26 }}>{icon}</div>
                <div style={{ fontSize:24, fontWeight:800, color, margin:"4px 0" }}>{val}</div>
                <div style={{ fontSize:12, color:"#94a3b8" }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Quick pending approvals */}
          {dashboard.pendingVoters?.length > 0 && (
            <div className="card">
              <h3 style={{ fontWeight:700, marginBottom:16 }}>⏳ Pending Approvals</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {dashboard.pendingVoters.map((v) => (
                  <div key={v._id} style={{ display:"flex", alignItems:"center", gap:12, background:"#1a1d27", padding:"12px 14px", borderRadius:10, flexWrap:"wrap" }}>
                    <div style={{ width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#fff", flexShrink:0 }}>
                      {v.name.charAt(0)}
                    </div>
                    <div style={{ flex:1, minWidth:140 }}>
                      <div style={{ fontWeight:700, fontSize:14 }}>{v.name} <span style={{ color:"#64748b", fontWeight:400, fontSize:12 }}>({v.studentId})</span></div>
                      <div style={{ color:"#94a3b8", fontSize:12 }}>{v.email} · {v.department} · Year {v.year}</div>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <button onClick={() => approve(v._id)} className="btn btn-success btn-sm">✅ Approve</button>
                      <button onClick={() => reject(v._id)}  className="btn btn-danger  btn-sm">❌ Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dashboard.pendingVoters?.length === 0 && (
            <div className="card text-center" style={{ padding:"36px 24px" }}>
              <div style={{ fontSize:40, marginBottom:10 }}>✅</div>
              <p style={{ fontWeight:600 }}>No pending approvals</p>
              <p className="text-muted mt-8" style={{ fontSize:13 }}>All voter registrations have been reviewed.</p>
            </div>
          )}
        </div>
      )}

      {/* ── VOTERS ── */}
      {tab === "voters" && (
        <div className="card fade-up">
          <h3 style={{ fontWeight:700, marginBottom:16 }}>Pending Voter Approvals</h3>
          {voters.length === 0 ? (
            <div className="text-center" style={{ padding:"36px 0", color:"#94a3b8" }}>✅ No pending voters</div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {voters.map((v) => (
                <div key={v._id} style={{ display:"flex", alignItems:"center", gap:12, background:"#1a1d27", padding:"14px 16px", borderRadius:10, flexWrap:"wrap" }}>
                  <div style={{ width:36, height:36, borderRadius:"50%", background:"#2a2d3e", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, flexShrink:0 }}>{v.name.charAt(0)}</div>
                  <div style={{ flex:1, minWidth:160 }}>
                    <div style={{ fontWeight:700 }}>{v.name} <span style={{ color:"#64748b", fontSize:12 }}>({v.studentId})</span></div>
                    <div style={{ color:"#94a3b8", fontSize:12 }}>{v.email} · {v.department} · Year {v.year}</div>
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={() => approve(v._id)} className="btn btn-success btn-sm">✅ Approve</button>
                    <button onClick={() => reject(v._id)}  className="btn btn-danger  btn-sm">❌ Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── ELECTIONS ── */}
      {tab === "elections" && (
        <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:20 }}>
          {/* Create form */}
          <div className="card">
            <h3 style={{ fontWeight:700, marginBottom:18 }}>➕ Create New Election</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              <div style={{ gridColumn:"1/-1" }}>
                <label className="label">Title *</label>
                {inp({ placeholder:"Student Council Election 2025", value:eForm.title, onChange:setE("title") })}
              </div>
              <div style={{ gridColumn:"1/-1" }}>
                <label className="label">Description</label>
                <textarea className="input" style={{ marginTop:4, resize:"vertical", minHeight:64 }} placeholder="Brief description of the election…" value={eForm.description} onChange={setE("description")} />
              </div>
              <div>
                <label className="label">Start Time *</label>
                {inp({ type:"datetime-local", value:eForm.startTime, onChange:setE("startTime") })}
              </div>
              <div>
                <label className="label">End Time *</label>
                {inp({ type:"datetime-local", value:eForm.endTime, onChange:setE("endTime") })}
              </div>
            </div>
            <button className="btn btn-primary" style={{ marginTop:16 }} onClick={createElection} disabled={saving}>
              {saving ? <Spinner /> : "Create Election"}
            </button>
          </div>

          {/* Election list */}
          {elections.map((el) => (
            <div key={el._id} className="card" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, flexWrap:"wrap" }}>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                  {statusBadge(el.status)}
                </div>
                <h4 style={{ fontWeight:700, marginBottom:3 }}>{el.title}</h4>
                <p style={{ color:"#94a3b8", fontSize:12 }}>
                  {el.totalVotesCast} votes cast · {new Date(el.startTime).toLocaleDateString()} → {new Date(el.endTime).toLocaleDateString()}
                </p>
              </div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {el.status === "upcoming" && <button onClick={() => startElection(el._id)} className="btn btn-success btn-sm">▶ Start</button>}
                {el.status === "active"   && <button onClick={() => endElection(el._id)}   className="btn btn-danger  btn-sm">⏹ End</button>}
                <button onClick={() => deleteElection(el._id)} style={{ background:"#2a2d3e", color:"#94a3b8", border:"none", padding:"6px 12px", borderRadius:7, fontWeight:600, fontSize:12, cursor:"pointer" }}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── CANDIDATES ── */}
      {tab === "candidates" && (
        <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:20 }}>
          {/* Add form */}
          <div className="card">
            <h3 style={{ fontWeight:700, marginBottom:18 }}>➕ Add Candidate</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              <div style={{ gridColumn:"1/-1" }}>
                <label className="label">Election *</label>
                {sel({ value:cForm.election, onChange:setC("election") }, elections.filter((e) => e.status !== "ended").map((e) => ({ v:e._id, l:e.title })))}
              </div>
              <div><label className="label">Full Name *</label>{inp({ placeholder:"Arjun Mehta", value:cForm.name, onChange:setC("name") })}</div>
              <div><label className="label">Position *</label>{inp({ placeholder:"President", value:cForm.position, onChange:setC("position") })}</div>
              <div><label className="label">Department *</label>{sel({ value:cForm.department, onChange:setC("department") }, DEPTS)}</div>
              <div><label className="label">Year *</label>{sel({ value:cForm.year, onChange:setC("year") }, [{v:"1",l:"Year 1"},{v:"2",l:"Year 2"},{v:"3",l:"Year 3"},{v:"4",l:"Year 4"}])}</div>
              <div><label className="label">Student ID *</label>{inp({ placeholder:"CS2022001", value:cForm.studentId, onChange:setC("studentId") })}</div>
              <div><label className="label">Symbol (emoji)</label>{inp({ placeholder:"🌟", value:cForm.symbol, onChange:setC("symbol") })}</div>
              <div style={{ gridColumn:"1/-1" }}>
                <label className="label">Manifesto</label>
                <textarea className="input" style={{ marginTop:4, resize:"vertical", minHeight:72 }} placeholder="Candidate's promises and agenda…" value={cForm.manifesto} onChange={setC("manifesto")} />
              </div>
            </div>
            <button className="btn btn-primary" style={{ marginTop:16 }} onClick={addCandidate} disabled={saving}>
              {saving ? <Spinner /> : "Add Candidate"}
            </button>
          </div>

          {/* Candidates per election */}
          {elections.map((el) => (
            <CandidateList key={el._id} election={el} onRemove={removeCandidate} />
          ))}
        </div>
      )}
    </div>
  );
}

// Sub-component: candidate list per election
function CandidateList({ election, onRemove }) {
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    API.get(`/candidates?election=${election._id}`)
      .then((r) => setCandidates(r.data.candidates))
      .catch(() => {});
  }, [election._id]);

  if (candidates.length === 0) return null;

  return (
    <div className="card">
      <h4 style={{ fontWeight:700, marginBottom:14 }}>{election.title}</h4>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {candidates.map((c) => (
          <div key={c._id} style={{ display:"flex", alignItems:"center", gap:12, background:"#1a1d27", padding:"12px 14px", borderRadius:10 }}>
            <div style={{ fontSize:24 }}>{c.symbol}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:14 }}>{c.name}</div>
              <div style={{ color:"#94a3b8", fontSize:12 }}>{c.position} · {c.department} · Year {c.year} · {c.voteCount} votes</div>
            </div>
            <button onClick={() => onRemove(c._id)} style={{ background:"#ef444420", color:"#ef4444", border:"1px solid #ef444430", padding:"5px 12px", borderRadius:7, fontWeight:600, fontSize:12, cursor:"pointer" }}>
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState } from "react";
