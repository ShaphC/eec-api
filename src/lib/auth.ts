export function validateApiKey(
  request: Request
) {
  const apiKey =
    request.headers.get("x-api-key");

  const expectedKey =
    process.env.WIDGET_API_KEY;

  if (!apiKey || !expectedKey) {
    return false;
  }

  return apiKey === expectedKey;
}