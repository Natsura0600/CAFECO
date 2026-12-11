import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#141210", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 24, height: 24, borderRadius: 24, border: "6px solid #F5EFE3", marginRight: -6 }} />
        <div style={{ width: 24, height: 24, borderRadius: 24, border: "6px solid #A9A396" }} />
      </div>
    ),
    size,
  );
}
