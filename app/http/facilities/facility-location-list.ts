import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { ListFacilityLocationsQuery: Facilities.Queries.ListFacilityLocations };

export const FacilityLocationList = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);
  const params = context.request.params();

  const userId = context.identity.userId() as bg.UUIDType;
  const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);

  const result = await deps.ListFacilityLocationsQuery.execute(userId, facilityId);

  if (!result) return new Response(null, { status: 404 });

  return Response.json({
    ...result,
    locations: result.locations.map((location) => ({
      ...location,
      createdAt: tools.DateFormatter.datetime(tools.Timestamp.fromValueSafe(location.createdAt)),
    })),
  });
};
