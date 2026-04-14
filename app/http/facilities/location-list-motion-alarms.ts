import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { ListLocationMotionAlarmsQuery: Facilities.Queries.ListLocationMotionAlarms };

export const LocationListMotionAlarms = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;
  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
  const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));

  const result = await deps.ListLocationMotionAlarmsQuery.execute(facilityId, locationId, userId);

  return c.json(result);
};
