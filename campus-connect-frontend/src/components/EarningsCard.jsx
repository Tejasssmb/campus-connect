import React from "react";

function EarningsCard({ profile }) {
  if (!profile) return null;

  return (
    <div
      style={{
        backgroundColor: "#e0f2fe",
        padding: "12px",
        borderRadius: "8px",
        marginBottom: "20px"
      }}
    >
      💰 <strong>Total Earnings:</strong> ₹{profile.earnings || 0}
    </div>
  );
}

export default EarningsCard;