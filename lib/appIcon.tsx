import { ImageResponse } from "next/og";

/** The "P" app icon as a PNG, drawn at any size (used for the favicon, Apple and Android icons). */
export function appIcon(size: number, { rounded = true } = {}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a62e0",
          color: "white",
          fontSize: size * 0.62,
          fontWeight: 700,
          fontFamily: "sans-serif",
          borderRadius: rounded ? size * 0.22 : 0,
        }}
      >
        P
      </div>
    ),
    { width: size, height: size },
  );
}
