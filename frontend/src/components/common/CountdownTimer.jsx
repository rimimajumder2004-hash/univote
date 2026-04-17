import { useState, useEffect } from "react";

const CountdownTimer = ({ endTime, onExpire }) => {
  const calc = () => {
    const diff = new Date(endTime) - new Date();
    if (diff <= 0) return null;
    return {
      h: Math.floor(diff / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  };

  const [time, setTime] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => {
      const t = calc();
      setTime(t);
      if (!t) { clearInterval(id); onExpire?.(); }
    }, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  if (!time) return <span style={{ color: "#ef4444", fontWeight: 700 }}>Ended</span>;

  const pad  = (n) => String(n).padStart(2, "0");
  const urgent = time.h === 0 && time.m < 30;
  const color  = urgent ? "#ef4444" : time.h < 2 ? "#f59e0b" : "#22c55e";

  return (
    <span style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 15, color }}>
      ⏱ {pad(time.h)}:{pad(time.m)}:{pad(time.s)}
    </span>
  );
};

export default CountdownTimer;
