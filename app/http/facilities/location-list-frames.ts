import * as bg from "@bgord/bun";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { ListLocationFramesQuery: Facilities.Queries.ListLocationFrames };

export const LocationListFrames = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);
  const params = context.request.params();

  const userId = context.identity.userId() as bg.UUIDType;
  const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
  const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

  const result = await deps.ListLocationFramesQuery.execute(userId, facilityId, locationId);

  if (!result) return new Response(null, { status: 404 });

  return Response.json(result);
};
