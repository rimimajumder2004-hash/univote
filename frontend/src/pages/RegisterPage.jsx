import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, clearError, clearFlags } from "../features/auth/authSlice";
import { Spinner } from "../components/common/Loader";
import toast from "react-hot-toast";

const DEPTS = ["Computer Science","Information Technology","Electronics","Mechanical","Civil","Chemical","MBA","BBA","BCom","Arts","Science"];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:"", email:"", password:"", confirmPassword:"", studentId:"", department:"", year:"" });
  const { loading, error, registerSuccess } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (registerSuccess) {
      toast.success("Registered! Awaiting admin approval.");
      dispatch(clearFlags());
      navigate("/login");
    }
  }, [registerSuccess]);

  useEffect(() => { if (error) toast.error(error); }, [error]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const next1 = () => {
    if (!form.name || !form.email) { toast.error("Name and email are required"); return; }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) { toast.error("Enter a valid email"); return; }
    dispatch(clearError()); setStep(2);
  };

  const next2 = () => {
    if (!form.studentId || !form.department || !form.year) { toast.error("All fields are required"); return; }
    dispatch(clearError()); setStep(3);
  };

  const submit = () => {
    if (!form.password) { toast.error("Password is required"); return; }
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (form.password !== form.confirmPassword) { toast.error("Passwords do not match"); return; }
    dispatch(registerUser({ name: form.name, email: form.email, password: form.password, studentId: form.studentId, department: form.department, year: form.year }));
  };

  const inp = (props) => <input className="input" {...props} />;
  const sel = (props, opts) => (
    <select className="input" {...props}>
      <option value="">Select…</option>
      {opts.map((o) => <option key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</option>)}
    </select>
  );

  const stepDot = (n) => (
    <div key={n} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
      <div style={{ width:32, height:32, borderRadius:"50%", background: step > n ? "#22c55e" : step === n ? "#6366f1" : "#2a2d3e", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:13, color:"#fff", transition:"all .2s" }}>
        {step > n ? "✓" : n}
      </div>
      <span style={{ fontSize:11, color: step === n ? "#6366f1" : "#64748b" }}>
        {n===1?"Personal":n===2?"Academic":"Password"}
      </span>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"32px 16px" }}>
      <div style={{ width:"100%", maxWidth:460 }}>

        {/* Header */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:44 }}>🗳️</div>
          <h1 style={{ fontSize:26, fontWeight:800, marginTop:8 }}>Create Account</h1>
          <p className="text-muted mt-8" style={{ fontSize:14 }}>Register to participate in college elections</p>
        </div>

        {/* Step indicators */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28, position:"relative" }}>
          <div style={{ position:"absolute", top:16, left:"16%", right:"16%", height:2, background:"#2a2d3e", zIndex:0 }} />
          {[1,2,3].map(stepDot)}
        </div>

        <div className="card fade-up">
          {step === 1 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <h3 style={{ fontWeight:700, marginBottom:4 }}>Personal Information</h3>
              <div className="field"><label className="label">Full Name *</label>{inp({ placeholder:"Arjun Mehta", value:form.name, onChange:set("name") })}</div>
              <div className="field"><label className="label">Email Address *</label>{inp({ type:"email", placeholder:"arjun@college.edu", value:form.email, onChange:set("email") })}</div>
              <button className="btn btn-primary mt-8" style={{ width:"100%" }} onClick={next1}>Next →</button>
            </div>
          )}

          {step === 2 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <h3 style={{ fontWeight:700, marginBottom:4 }}>Academic Details</h3>
              <div className="field"><label className="label">Student ID *</label>{inp({ placeholder:"CS2022001", value:form.studentId, onChange:set("studentId") })}<span style={{ fontSize:11, color:"#64748b", marginTop:2 }}>Format: Dept code + Year + Roll (e.g. CS2022001)</span></div>
              <div className="field"><label className="label">Department *</label>{sel({ value:form.department, onChange:set("department") }, DEPTS)}</div>
              <div className="field"><label className="label">Year *</label>{sel({ value:form.year, onChange:set("year") }, [{v:"1",l:"Year 1"},{v:"2",l:"Year 2"},{v:"3",l:"Year 3"},{v:"4",l:"Year 4"}])}</div>
              <div style={{ display:"flex", gap:10, marginTop:8 }}>
                <button className="btn btn-ghost" style={{ flex:1 }} onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary" style={{ flex:1 }} onClick={next2}>Next →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <h3 style={{ fontWeight:700, marginBottom:4 }}>Set Password</h3>
              <div className="field"><label className="label">Password *</label>{inp({ type:"password", placeholder:"Min 6 characters", value:form.password, onChange:set("password") })}</div>
              <div className="field"><label className="label">Confirm Password *</label>{inp({ type:"password", placeholder:"Repeat password", value:form.confirmPassword, onChange:set("confirmPassword") })}</div>
              <div style={{ display:"flex", gap:10, marginTop:8 }}>
                <button className="btn btn-ghost" style={{ flex:1 }} onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" style={{ flex:1 }} onClick={submit} disabled={loading}>
                  {loading ? <Spinner /> : "Submit"}
                </button>
              </div>
            </div>
          )}
        </div>

        <p style={{ textAlign:"center", marginTop:20, fontSize:14, color:"#94a3b8" }}>
          Already registered? <Link to="/login" style={{ color:"#6366f1", fontWeight:600 }}>Login here</Link>
        </p>
      </div>
    </div>
  );
}
