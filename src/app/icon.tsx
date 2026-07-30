import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Favicon: the CampusCare shield + cross, simplified for 32px. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #059669 0%, #10B981 50%, #2563EB 100%)",
          borderRadius: 7,
        }}
      >
        <div style={{ position: "relative", width: 18, height: 18, display: "flex" }}>
          <div
            style={{
              position: "absolute",
              left: 6.5,
              top: 0,
              width: 5,
              height: 18,
              background: "#fff",
              borderRadius: 1.5,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 6.5,
              width: 18,
              height: 5,
              background: "#fff",
              borderRadius: 1.5,
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
