const requests = new Map<
  string,
  {
    count: number;
    timestamp: number;
  }
>();

const MAX_REQUESTS = 10;

const WINDOW_MS = 60 * 60 * 1000;

export function checkRateLimit(
  visitorId: string
) {
  const now = Date.now();

  const existing = requests.get(visitorId);

  if (!existing) {
    requests.set(visitorId, {
      count: 1,
      timestamp: now,
    });

    return true;
  }

  const expired =
    now - existing.timestamp > WINDOW_MS;

  if (expired) {
    requests.set(visitorId, {
      count: 1,
      timestamp: now,
    });

    return true;
  }

  if (existing.count >= MAX_REQUESTS) {
    return false;
  }

  existing.count += 1;

  requests.set(visitorId, existing);

  return true;
}