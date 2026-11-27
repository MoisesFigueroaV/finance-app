import { hc } from "hono/client";
import { AppType } from "@/app/api/[[...route]]/route";

/**
 * En el navegador la API siempre está en el mismo dominio que la página,
 * así funciona en localhost, en Vercel y en cualquier dominio sin configurar nada.
 */
const baseUrl =
  typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");

export const client = hc<AppType>(baseUrl, {
  init: {
    credentials: "include",
  },
});
