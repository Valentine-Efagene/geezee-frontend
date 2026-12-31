/** Browsers report here what the stricter policy in next.config.ts would block. Read the reports before enforcing it. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 8_192) {
    return new Response(null, { status: 413 });
  }
  try {
    const { "csp-report": report } = JSON.parse((await request.text()).slice(0, 8_192));
    const field = (name: string) =>
      // Without the query: it can hold an order number.
      String(report[name] ?? "").split("?")[0].replace(/\s/g, " ").slice(0, 200);
    console.warn(
      `[csp] ${field("effective-directive") || field("violated-directive")} blocked ${field("blocked-uri")} on ${field("document-uri")}`,
    );
  } catch {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204 });
}
