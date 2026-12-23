import { ImageResponse } from "next/og";

export const alt = "CO Café, una rama de CO Soluciones: carta con QR y pedidos en tu panel para cafeterías";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#F5EFE3", color: "#141210", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, background: "#141210", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 24, height: 24, borderRadius: 24, border: "6px solid #F5EFE3", marginRight: -6 }} />
            <div style={{ width: 24, height: 24, borderRadius: 24, border: "6px solid #A9A396" }} />
          </div>
          <div style={{ fontSize: 34, fontWeight: 700 }}>CO Café</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Tu carta al día y los pedidos en tu panel.</div>
          <div style={{ fontSize: 34, marginTop: 28, color: "#4A443B" }}>Una rama de CO Soluciones para cafeterías · Probala gratis 14 días</div>
        </div>
      </div>
    ),
    size,
  );
}
