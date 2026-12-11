import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#141210", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 66, height: 66, borderRadius: 66, border: "16px solid #F5EFE3", marginRight: -16 }} />
        <div style={{ width: 66, height: 66, borderRadius: 66, border: "16px solid #A9A396" }} />
      </div>
    ),
    size,
  );
}
