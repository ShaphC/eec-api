const requests = new Map<
  string,
  {
    count: number;
    windowStart: number;
    lastRequest: number;
  }
>();

const MAX_REQUESTS = 10;

const WINDOW_MS = 60 * 60 * 1000;

const COOLDOWN_MS = 10_000;

export function checkRateLimit(visitorId: string) {
  const now = Date.now();

  const existing = requests.get(visitorId);

  if (!existing) {
    requests.set(visitorId, {
      count: 1,
      windowStart: now,
      lastRequest: now,
    });

    return {
      allowed: true,
    };
  }

  if (now - existing.windowStart > WINDOW_MS) {
    requests.set(visitorId, {
      count: 1,
      windowStart: now,
      lastRequest: now,
    });

    return {
      allowed: true,
    };
  }

  const remainingCooldown =
    COOLDOWN_MS - (now - existing.lastRequest);

  if (remainingCooldown > 0) {
    return {
      allowed: false,
      reason: "cooldown",
      retryAfter: Math.ceil(remainingCooldown / 1000),
    };
  }

  if (existing.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      reason: "limit",
    };
  }

  existing.count += 1;
  existing.lastRequest = now;

  requests.set(visitorId, existing);

  return {
    allowed: true,
  };
}