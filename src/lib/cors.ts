const allowedOrigins =
  process.env.ALLOWED_ORIGINS?.split(",") ?? [];

export function corsHeaders(origin?: string) {
  const allowed =
    origin && allowedOrigins.includes(origin);

  return {
    "Access-Control-Allow-Origin": allowed
      ? origin
      : "null",

    "Access-Control-Allow-Methods":
      "POST, OPTIONS",

    "Access-Control-Allow-Headers":
      "Content-Type, X-API-Key",
  };
}