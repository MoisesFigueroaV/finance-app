import { ImageResponse } from "next/og";

import { APP_NAME, BRAND_COLOR, BRAND_COLOR_DARK } from "@/lib/brand";
import { BrandMarkImage } from "@/lib/brand-image";

export const alt = `${APP_NAME}: tus finanzas personales en un solo lugar`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          color: "#ffffff",
          backgroundImage: `linear-gradient(135deg, ${BRAND_COLOR} 0%, ${BRAND_COLOR_DARK} 100%)`,
        }}
      >
        <BrandMarkImage width={300} color="#ffffff" cutout={BRAND_COLOR} />
        <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -2 }}>{APP_NAME}</div>
        <div style={{ fontSize: 34, opacity: 0.85 }}>
          Ingresos, gastos, presupuestos y metas en un solo lugar
        </div>
      </div>
    ),
    size,
  );
}
