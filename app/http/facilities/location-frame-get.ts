import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import type * as infra from "+infra";

type Dependencies = { RemoteFileStorage: bg.RemoteFileStoragePort };

export const LocationFrameGet = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);
  const headers = context.request.headers();

  const userId = context.identity.userId();
  const key = v.parse(tools.ObjectKey, c.req.query("key"));

  if (!key.startsWith(`users/${userId}`)) return new Response(null, { status: 403 });

  const head = await deps.RemoteFileStorage.head(key);
  if (!head.exists) return c.notFound();

  const ifNoneMatchHeader = headers.get("if-none-match");

  if (ifNoneMatchHeader && bg.Hash.fromString(ifNoneMatchHeader).matches(head.etag)) {
    return bg.CacheFileMustRevalidate.notModified(head);
  }

  const stream = await deps.RemoteFileStorage.getStream(key);
  if (!stream) return c.notFound();

  return new Response(stream, { headers: bg.CacheFileMustRevalidate.fresh(head) });
};
