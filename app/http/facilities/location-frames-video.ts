/* cSpell:disable */
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

const format = tools.Mimes.mp4;

type Dependencies = {
  RemoteFileStorage: bg.RemoteFileStoragePort;
  ListFacilityLocationsQuery: Facilities.Queries.ListFacilityLocations;
};

export const LocationFramesVideo = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);
  const params = context.request.params();

  const userId = context.identity.userId() as bg.UUIDType;
  const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
  const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

  const result = await deps.ListFacilityLocationsQuery.execute(userId, facilityId);

  if (!result) return new Response(null, { status: 404 });
  if (!result.locations.map((location) => location.id).includes(locationId)) {
    return new Response(null, { status: 404 });
  }

  const frames = `${deps.RemoteFileStorage.root}/users/${userId}/facility/${facilityId}/location/${locationId}`;

  const streamer = Bun.spawn(
    [
      "ffmpeg",
      "-framerate",
      "24",
      "-pattern_type",
      "glob",
      "-i",
      `${frames}/*.webp`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-f",
      format.extensions[0]?.toString() as string,
      "-movflags",
      "frag_keyframe+empty_moov",
      "pipe:1",
    ],
    { stderr: "ignore" },
  );

  return new Response(streamer.stdout, { headers: { "content-type": format.mime.toString() } });
};
