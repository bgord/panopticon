import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = { ListLocationFramesQuery: Facilities.Queries.ListLocationFrames };

export const LocationListFrames =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

    const result = await deps.ListLocationFramesQuery.execute(userId, facilityId, locationId);

    if (!result) return new Response(null, { status: 404 });

    return Response.json(result);
  };
