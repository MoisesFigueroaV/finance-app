import { ImageResponse } from "next/og";

import { BRAND_COLOR } from "@/lib/brand";
import { BrandMarkImage } from "@/lib/brand-image";

export const size = { width: 180, height: 180 };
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
          background: BRAND_COLOR,
        }}
      >
        <BrandMarkImage width={150} color="#ffffff" cutout={BRAND_COLOR} />
      </div>
    ),
    size,
  );
}
