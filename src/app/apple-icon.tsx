import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)",
          borderRadius: "40px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 18,
            right: 22,
            width: 14,
            height: 14,
            borderRadius: 999,
            background: "#BFDBFE",
            opacity: 0.95,
          }}
        />
        <div
          style={{
            display: "flex",
            color: "white",
            fontSize: 112,
            fontWeight: 800,
            lineHeight: 1,
            fontFamily: "Arial Black, Arial, sans-serif",
            letterSpacing: "-4px",
            marginLeft: "-4px",
            marginTop: "6px",
          }}
        >
          P
        </div>
      </div>
    ),
    size,
  );
}
