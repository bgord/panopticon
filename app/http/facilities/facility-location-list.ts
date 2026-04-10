import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { ListFacilityLocationsQuery: Facilities.Queries.ListFacilityLocations };

export const FacilityLocationList = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  console.log(c.req.param("facilityId"));
  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));

  const list = await deps.ListFacilityLocationsQuery.execute(userId, facilityId);

  return c.json(
    list.map((location) => ({
      ...location,
      createdAt: tools.DateFormatter.datetime(tools.Timestamp.fromValue(location.createdAt)),
    })),
  );
};
