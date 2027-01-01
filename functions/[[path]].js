/** Forward application requests to the separately hosted Next.js server. */
export async function onRequest({ request, env }) {
  if (!env.APP_ORIGIN) {
    return new Response("Set APP_ORIGIN to the running Next.js application URL.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  const incoming = new URL(request.url);
  const origin = new URL(env.APP_ORIGIN);
  const target = new URL(incoming.pathname + incoming.search, origin.origin);
  const upstream = await fetch(new Request(target, request), { redirect: "manual" });
  const headers = new Headers(upstream.headers);
  const location = headers.get("location");
  if (location) {
    const redirect = new URL(location, target);
    if (redirect.origin === origin.origin) {
      headers.set("location", incoming.origin + redirect.pathname + redirect.search + redirect.hash);
    }
  }
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers });
}
