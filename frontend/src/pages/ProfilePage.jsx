import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getMe } from "../features/auth/authSlice";

const approvalStyle = {
  approved: { color:"#22c55e", bg:"#22c55e18", border:"#22c55e30", icon:"✅", label:"Approved" },
  pending:  { color:"#f59e0b", bg:"#f59e0b18", border:"#f59e0b30", icon:"⏳", label:"Pending"  },
  rejected: { color:"#ef4444", bg:"#ef444418", border:"#ef444430", icon:"❌", label:"Rejected"  },
};

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  useEffect(() => { dispatch(getMe()); }, []);

  if (!user) return null;

  const ap = approvalStyle[user.isApproved];

  return (
    <div className="page" style={{ maxWidth:680, margin:"0 auto" }}>
      <h1 style={{ fontSize:26, fontWeight:800, marginBottom:24 }}>My Profile</h1>

      {/* Profile header card */}
      <div className="card mb-16">
        <div style={{ display:"flex", alignItems:"center", gap:18, flexWrap:"wrap" }}>
          {/* Avatar */}
          <div style={{ width:68, height:68, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, fontWeight:900, flexShrink:0, color:"#fff" }}>
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div style={{ flex:1 }}>
            <h2 style={{ fontWeight:800, fontSize:20 }}>{user.name}</h2>
            <p style={{ color:"#94a3b8", fontSize:14, marginTop:3 }}>{user.email}</p>
            <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
              {/* Role badge */}
              <span className={`badge ${user.role === "admin" ? "badge-primary" : "badge-muted"}`}>
                {user.role === "admin" ? "🛡️ Admin" : "🎓 Student"}
              </span>
              {/* Approval badge */}
              <span style={{ background:ap.bg, color:ap.color, border:`1px solid ${ap.border}`, padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:600 }}>
                {ap.icon} {ap.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Academic info */}
      <div className="card mb-16">
        <h3 style={{ fontWeight:700, marginBottom:16 }}>Academic Information</h3>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12 }}>
          {[
            ["Student ID",  user.studentId],
            ["Department",  user.department],
            ["Year",        `Year ${user.year}`],
            ["Joined",      new Date(user.createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })],
          ].map(([label, val]) => (
            <div key={label} style={{ background:"#1a1d27", padding:"12px 14px", borderRadius:9 }}>
              <div style={{ fontSize:11, color:"#64748b", textTransform:"uppercase", letterSpacing:0.8, marginBottom:4 }}>{label}</div>
              <div style={{ fontWeight:600, fontSize:14 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Voting status */}
      <div className="card">
        <h3 style={{ fontWeight:700, marginBottom:16 }}>Voting Status</h3>

        {user.hasVoted ? (
          <div style={{ background:"#22c55e15", border:"1px solid #22c55e30", borderRadius:12, padding:"24px 20px", textAlign:"center" }}>
            <div style={{ fontSize:44 }}>✅</div>
            <div style={{ fontWeight:800, color:"#22c55e", fontSize:18, marginTop:10 }}>You have voted!</div>
            <div style={{ color:"#94a3b8", fontSize:13, marginTop:5 }}>
              Voted on {user.votedAt ? new Date(user.votedAt).toLocaleString("en-IN") : "—"}
            </div>
            <Link to="/results" className="btn btn-success" style={{ marginTop:16, display:"inline-flex" }}>
              View Results →
            </Link>
          </div>
        ) : user.isApproved === "approved" ? (
          <div style={{ background:"#6366f115", border:"1px solid #6366f130", borderRadius:12, padding:"24px 20px", textAlign:"center" }}>
            <div style={{ fontSize:44 }}>🗳️</div>
            <div style={{ fontWeight:800, color:"#6366f1", fontSize:18, marginTop:10 }}>Ready to Vote!</div>
            <div style={{ color:"#94a3b8", fontSize:13, marginTop:5 }}>You are approved. Head over to an active election to cast your vote.</div>
            <Link to="/elections" className="btn btn-primary" style={{ marginTop:16, display:"inline-flex" }}>
              Go to Elections →
            </Link>
          </div>
        ) : user.isApproved === "pending" ? (
          <div style={{ background:"#f59e0b15", border:"1px solid #f59e0b30", borderRadius:12, padding:"24px 20px", textAlign:"center" }}>
            <div style={{ fontSize:44 }}>⏳</div>
            <div style={{ fontWeight:800, color:"#f59e0b", fontSize:18, marginTop:10 }}>Approval Pending</div>
            <div style={{ color:"#94a3b8", fontSize:13, marginTop:5 }}>
              Your registration is under admin review. You will be notified once approved.
            </div>
          </div>
        ) : (
          <div style={{ background:"#ef444415", border:"1px solid #ef444430", borderRadius:12, padding:"24px 20px", textAlign:"center" }}>
            <div style={{ fontSize:44 }}>❌</div>
            <div style={{ fontWeight:800, color:"#ef4444", fontSize:18, marginTop:10 }}>Registration Rejected</div>
            <div style={{ color:"#94a3b8", fontSize:13, marginTop:5 }}>Your registration was not approved. Please contact the election committee.</div>
          </div>
        )}
      </div>
    </div>
  );
}
