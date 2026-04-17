import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

const features = [
  { icon: "🔐", title: "Secure Login",        desc: "Password and OTP-based authentication with JWT session management." },
  { icon: "✅", title: "Admin Approval",       desc: "Each student is verified by an admin before they can cast a vote." },
  { icon: "🗳️", title: "One Vote Per Student", desc: "Strict single-vote enforcement — no duplicates, no loopholes." },
  { icon: "📊", title: "Live Results",          desc: "See vote counts and percentages update as votes come in." },
  { icon: "🏆", title: "Winner Declaration",    desc: "The winner is automatically declared once the election ends." },
  { icon: "📧", title: "Email Notifications",   desc: "Students get notified when their registration is approved or rejected." },
];

const steps = [
  ["1", "Register",       "Fill in your details and submit your voter registration."],
  ["2", "Get Approved",   "The admin reviews and approves your registration."],
  ["3", "Login",          "Login with your email and password (or OTP)."],
  ["4", "Cast Your Vote", "Pick a candidate and confirm — one vote per student."],
  ["5", "View Results",   "Watch live results update as votes are counted."],
];

export default function LandingPage() {
  const { user } = useSelector((s) => s.auth);

  return (
    <div>
      {/* Hero */}
      <section style={{ minHeight: "88vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "60px 20px", background: "radial-gradient(ellipse 80% 50% at 50% -10%, #6366f125, transparent)" }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🗳️</div>
        <h1 style={{ fontSize: "clamp(32px,6vw,60px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 20 }}>
          College Elections,{" "}
          <span style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Done Right
          </span>
        </h1>
        <p style={{ fontSize: 17, color: "#94a3b8", maxWidth: 520, lineHeight: 1.7, marginBottom: 40 }}>
          UniVote is a secure, transparent online voting platform built for college elections. Fast, fair, and fully digital.
        </p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
          {user ? (
            <Link to="/elections" className="btn btn-primary btn-lg">View Elections →</Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary btn-lg">Register to Vote</Link>
              <Link to="/login"    className="btn btn-outline btn-lg">Login</Link>
            </>
          )}
        </div>

        <div style={{ display: "flex", gap: 48, marginTop: 64, flexWrap: "wrap", justifyContent: "center" }}>
          {[["Secure", "JWT + bcrypt"], ["Transparent", "Live results"], ["Simple", "Easy to use"]].map(([t, s]) => (
            <div key={t} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#6366f1" }}>{t}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{s}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 20px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: 32, fontWeight: 800, marginBottom: 10 }}>Everything you need</h2>
        <p style={{ textAlign: "center", color: "#94a3b8", marginBottom: 48, fontSize: 15 }}>Built with MongoDB · Express · React · Node.js</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 }}>
          {features.map((f) => (
            <div key={f.title} className="card fade-up" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ fontSize: 32 }}>{f.icon}</span>
              <h3 style={{ fontWeight: 700, fontSize: 16 }}>{f.title}</h3>
              <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "80px 20px", background: "#1a1d2780" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontSize: 32, fontWeight: 800, marginBottom: 48 }}>How it works</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {steps.map(([num, title, desc]) => (
              <div key={num} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{ minWidth: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, flexShrink: 0 }}>{num}</div>
                <div>
                  <h4 style={{ fontWeight: 700, marginBottom: 3 }}>{title}</h4>
                  <p style={{ color: "#94a3b8", fontSize: 14 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ textAlign: "center", padding: "28px 20px", borderTop: "1px solid #2a2d3e", color: "#64748b", fontSize: 13 }}>
        🗳️ UniVote — College Election System · Final Year Project · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
