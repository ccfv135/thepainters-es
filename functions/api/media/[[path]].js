export async function onRequestGet(context) {
  const { env, params } = context;
  const key = Array.isArray(params.path) ? params.path.join("/") : params.path;

  if (!key || (!key.startsWith("results/") && !key.startsWith("masks/"))) {
    return new Response("Not found", { status: 404 });
  }

  const object = await env.PHOTOS.get(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");

  return new Response(object.body, { headers });
}
