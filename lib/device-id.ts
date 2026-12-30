const KEY = "geezee_device";

/** A random value this browser keeps, so only sign-ins from new browsers are reported by email. */
export function deviceId(): string | undefined {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Private browsing, or an old browser: this sign-in counts as a new one.
    return undefined;
  }
}
