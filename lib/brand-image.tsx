import {
  BRAND_VIEWBOX,
  CLASP,
  CLASP_DOT,
  FLAP_PATH,
  WALLET,
  WING_PATH,
} from "@/lib/brand";

/** Marca con colores fijos, para ImageResponse (sin clases CSS) */
export const BrandMarkImage = ({
  width,
  color,
  cutout,
}: {
  width: number;
  color: string;
  cutout: string;
}) => (
  <svg viewBox={BRAND_VIEWBOX} width={width} height={(width * 40) / 64} fill={color}>
    <path d={WING_PATH} opacity={0.8} />
    <path d={WING_PATH} opacity={0.8} transform="translate(64 0) scale(-1 1)" />
    <path d={FLAP_PATH} opacity={0.9} />
    <rect {...WALLET} />
    <rect {...CLASP} fill={cutout} />
    <circle {...CLASP_DOT} />
  </svg>
);
