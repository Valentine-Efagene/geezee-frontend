const AUTH_PATHS = new Set(["/login", "/signup", "/forgot-password"]);

export function isAuthPath(pathname: string): boolean {
  return AUTH_PATHS.has(pathname);
}