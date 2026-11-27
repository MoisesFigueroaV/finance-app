import {
  BRAND_VIEWBOX,
  CLASP,
  CLASP_DOT,
  FLAP_PATH,
  WALLET,
  WING_PATH,
} from "@/lib/brand";

type Props = {
  className?: string;
  /** Color del cierre de la billetera (el "hueco") */
  cutoutClassName?: string;
};

/** Billetera con alas. Toma el color de `currentColor`. */
export const BrandMark = ({ className, cutoutClassName = "fill-background" }: Props) => (
  <svg viewBox={BRAND_VIEWBOX} fill="currentColor" aria-hidden className={className}>
    <path d={WING_PATH} opacity={0.75} />
    <path d={WING_PATH} opacity={0.75} transform="translate(64 0) scale(-1 1)" />
    <path d={FLAP_PATH} opacity={0.85} />
    <rect {...WALLET} />
    <rect {...CLASP} className={cutoutClassName} />
    <circle {...CLASP_DOT} />
  </svg>
);
