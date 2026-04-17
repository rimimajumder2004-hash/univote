export const Spinner = ({ size = 20, color = "#fff" }) => (
  <>
    <div style={{ width: size, height: size, border: `2.5px solid rgba(255,255,255,0.2)`, borderTop: `2.5px solid ${color}`, borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </>
);

export const PageLoader = ({ text = "Loading..." }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "70vh", gap: 14 }}>
    <Spinner size={40} color="#6366f1" />
    <p style={{ color: "#94a3b8", fontSize: 14 }}>{text}</p>
  </div>
);
