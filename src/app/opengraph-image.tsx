import { ImageResponse } from "next/og";

export const alt = "Trueread · Intelligence to decide with";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0D0D0E", color: "#F2F2F0", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90 }}>
        <div style={{ fontSize: 30, color: "#E3832E", letterSpacing: 6, textTransform: "uppercase" }}>Trueread</div>
        <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.02, marginTop: 24 }}>Intelligence to decide with.</div>
        <div style={{ fontSize: 34, color: "#9FA1A3", marginTop: 32 }}>The figure that matters, and where it came from.</div>
      </div>
    ),
    size,
  );
}
