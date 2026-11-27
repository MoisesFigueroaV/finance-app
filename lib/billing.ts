/**
 * Suscripciones de pago (Lemon Squeezy). Desactivadas por defecto:
 * pon NEXT_PUBLIC_BILLING_ENABLED=true para mostrar el plan Pro y el paywall.
 */
export const BILLING_ENABLED = process.env.NEXT_PUBLIC_BILLING_ENABLED === "true";
