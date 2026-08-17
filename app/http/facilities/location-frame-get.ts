import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";

type Dependencies = { RemoteFileStorage: bg.RemoteFileStoragePort };

export const LocationFrameGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const headers = context.request.headers();
    const query = context.request.query();

    const userId = context.identity.userId();
    const key = v.parse(tools.ObjectKey, query["key"]);

    if (!key.startsWith(`users/${userId}`)) return new Response(null, { status: 403 });

    const head = await deps.RemoteFileStorage.head(key);
    if (!head.exists) return new Response(null, { status: 404 });

    const ifNoneMatchHeader = headers.get("if-none-match");

    if (ifNoneMatchHeader && bg.Hash.fromString(ifNoneMatchHeader).matches(head.etag)) {
      return bg.CacheFileMustRevalidate.notModified(head);
    }

    const stream = await deps.RemoteFileStorage.getStream(key);
    if (!stream) return new Response(null, { status: 404 });

    return new Response(stream, { headers: bg.CacheFileMustRevalidate.fresh(head) });
  };
