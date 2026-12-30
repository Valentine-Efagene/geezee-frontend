/** Keys in emailed links look like `v1.<expiry in seconds>.<signature>`. Older emails carry a token with no date. */
export function isExpiredLinkKey(key: string, now = Date.now()): boolean {
  const expires = key.match(/^v1\.(\d+)\./)?.[1];
  return expires !== undefined && Number(expires) * 1000 <= now;
}

export function trackingPath(orderNumber: string, key?: string | null) {
  return `/track?order=${encodeURIComponent(orderNumber)}${key ? `#key=${key}` : ""}`;
}
