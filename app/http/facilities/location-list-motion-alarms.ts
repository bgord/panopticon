import type * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = { ListLocationMotionAlarmsQuery: Facilities.Queries.ListLocationMotionAlarms };

export const LocationListMotionAlarms =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();

    const userId = context.identity.authenticatedUserId();
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

    const result = await deps.ListLocationMotionAlarmsQuery.execute(facilityId, locationId, userId);

    return Response.json(result);
  };
