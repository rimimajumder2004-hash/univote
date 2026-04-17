import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, sendOTP, verifyOTP, clearError } from "../features/auth/authSlice";
import { Spinner } from "../components/common/Loader";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [mode, setMode]       = useState("password");
  const [email, setEmail]     = useState("");
  const [password, setPass]   = useState("");
  const [otp, setOtp]         = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [timer, setTimer]     = useState(0);

  const { loading, error, otpSent, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate("/elections"); }, [user]);
  useEffect(() => { if (otpSent) { setOtpStep(true); setTimer(60); toast.success("OTP sent! Check your email (or backend console)."); } }, [otpSent]);
  useEffect(() => { if (error) { toast.error(error); dispatch(clearError()); } }, [error]);
  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(res)) { toast.success("Welcome back!"); navigate("/elections"); }
  };

  const handleSendOTP = async () => {
    if (!email) { toast.error("Enter your email first"); return; }
    dispatch(sendOTP(email));
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) { toast.error("Enter the 6-digit OTP"); return; }
    const res = await dispatch(verifyOTP({ email, otp }));
    if (verifyOTP.fulfilled.match(res)) { toast.success("Login successful!"); navigate("/elections"); }
  };

  const tabBtn = (m, label) => (
    <button onClick={() => { setMode(m); setOtpStep(false); dispatch(clearError()); }}
      style={{ flex:1, padding:"10px 0", border:"none", cursor:"pointer", fontWeight:600, fontSize:14, borderRadius:7, background: mode===m ? "#6366f1" : "transparent", color: mode===m ? "#fff" : "#94a3b8", transition:"all .15s" }}>
      {label}
    </button>
  );

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"32px 16px" }}>
      <div style={{ width:"100%", maxWidth:420 }}>

        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:44 }}>🗳️</div>
          <h1 style={{ fontSize:26, fontWeight:800, marginTop:8 }}>Welcome Back</h1>
          <p className="text-muted mt-8" style={{ fontSize:14 }}>Login to access UniVote</p>
        </div>

        {/* Tab switcher */}
        <div style={{ display:"flex", background:"#1a1d27", padding:4, borderRadius:10, border:"1px solid #2a2d3e", marginBottom:24, gap:2 }}>
          {tabBtn("password", "🔒 Password")}
          {tabBtn("otp",      "📧 OTP Login")}
        </div>

        <div className="card fade-up">
          {mode === "password" ? (
            <form onSubmit={handlePasswordLogin} style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div className="field"><label className="label">Email</label><input className="input" type="email" placeholder="arjun@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div className="field"><label className="label">Password</label><input className="input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPass(e.target.value)} required /></div>
              <button type="submit" className="btn btn-primary mt-8" style={{ width:"100%" }} disabled={loading}>
                {loading ? <Spinner /> : "Login →"}
              </button>
            </form>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div className="field">
                <label className="label">Email</label>
                <div style={{ display:"flex", gap:8 }}>
                  <input className="input" type="email" placeholder="arjun@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} disabled={otpStep} style={{ flex:1 }} />
                  {!otpStep && (
                    <button className="btn btn-primary" onClick={handleSendOTP} disabled={loading} style={{ whiteSpace:"nowrap" }}>
                      {loading ? <Spinner /> : "Send OTP"}
                    </button>
                  )}
                </div>
              </div>

              {otpStep && (
                <>
                  <div className="field">
                    <label className="label">Enter 6-digit OTP</label>
                    <input className="input" maxLength={6} placeholder="------" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g,""))}
                      style={{ textAlign:"center", letterSpacing:10, fontSize:22, fontFamily:"monospace" }} />
                    <span style={{ fontSize:12, color:"#64748b", marginTop:4 }}>
                      {timer > 0 ? <span style={{ color:"#f59e0b" }}>Resend in {timer}s</span> : <span style={{ color:"#6366f1", cursor:"pointer" }} onClick={handleSendOTP}>Resend OTP</span>}
                    </span>
                  </div>
                  <button className="btn btn-primary" style={{ width:"100%" }} onClick={handleVerifyOTP} disabled={loading}>
                    {loading ? <Spinner /> : "Verify & Login →"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Demo credentials */}
        <div style={{ marginTop:16, background:"#1a1d27", border:"1px solid #2a2d3e", borderRadius:10, padding:14 }}>
          <p style={{ fontSize:12, fontWeight:700, color:"#64748b", marginBottom:6 }}>🧪 DEMO CREDENTIALS</p>
          <p style={{ fontSize:12, color:"#94a3b8" }}>Admin : admin@univote.com / Admin@123</p>
          <p style={{ fontSize:12, color:"#94a3b8" }}>Voter : arjun@college.edu / Test@123</p>
        </div>

        <p style={{ textAlign:"center", marginTop:16, fontSize:14, color:"#94a3b8" }}>
          New student? <Link to="/register" style={{ color:"#6366f1", fontWeight:600 }}>Register here</Link>
        </p>
      </div>
    </div>
  );
}
