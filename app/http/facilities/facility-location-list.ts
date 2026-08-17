import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = { ListFacilityLocationsQuery: Facilities.Queries.ListFacilityLocations };

export const FacilityLocationList =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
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
