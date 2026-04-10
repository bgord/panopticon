import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { ListLocationFramesQuery: Facilities.Queries.ListLocationFrames };

export const LocationListFrames = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
  const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));

  const result = await deps.ListLocationFramesQuery.execute(userId, facilityId, locationId);

  if (!result) return new Response(null, { status: 404 });

  return c.json({
    ...result,
    frames: result.frames.map((frame) => ({
      ...frame,
      capturedAt: tools.DateFormatter.datetime(tools.Timestamp.fromValue(frame.capturedAt)),
    })),
  });
};
