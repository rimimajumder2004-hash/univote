// ─── Navbar.jsx ───────────────────────────────────────────────────────────
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../features/auth/authSlice";
import toast from "react-hot-toast";

export const Navbar = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  const logout = async () => {
    await dispatch(logoutUser());
    toast.success("Logged out");
    navigate("/login");
  };

  const link = (to, label) => (
    <Link to={to} style={{
      color: pathname === to ? "#6366f1" : "#94a3b8",
      fontWeight: 600, fontSize: 14,
      padding: "6px 12px", borderRadius: 7,
      background: pathname === to ? "#6366f115" : "transparent",
      transition: "all .15s",
    }}>{label}</Link>
  );

  return (
    <nav style={{
      background: "rgba(15,17,23,0.95)", backdropFilter: "blur(12px)",
      borderBottom: "1px solid #2a2d3e", position: "sticky", top: 0,
      zIndex: 100, padding: "0 24px", height: 60,
      display: "flex", alignItems: "center", justifyContent: "space-between",
    }}>
      <Link to="/" style={{ fontWeight: 800, fontSize: 18, color: "#f1f5f9", display: "flex", alignItems: "center", gap: 8 }}>
        🗳️ <span style={{ color: "#6366f1" }}>Uni</span>Vote
      </Link>

      {user && (
        <div style={{ display: "flex", gap: 2 }}>
          {link("/elections", "Elections")}
          {user.isApproved === "approved" && link("/vote", "Vote")}
          {link("/results", "Results")}
          {user.role === "admin" && link("/admin", "Admin")}
          {link("/profile", "Profile")}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {user ? (
          <>
            <div style={{ textAlign: "right", lineHeight: 1.3 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{user.name.split(" ")[0]}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>
                {user.role === "admin" ? "🛡️ Admin" : user.isApproved === "approved" ? "✅ Voter" : "⏳ Pending"}
              </div>
            </div>
            <button onClick={logout} className="btn btn-ghost btn-sm">Logout</button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
        )}
      </div>
    </nav>
  );
};
