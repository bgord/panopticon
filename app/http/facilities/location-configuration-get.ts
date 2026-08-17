import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  Clock: bg.ClockPort;
  HashContent: bg.HashContentStrategy;
  GetLocationConfigurationQuery: Facilities.Queries.GetLocationConfiguration;
};

export const LocationConfigurationGet =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const body = await context.request.json();

    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);
    const ingestionKey = v.parse(bg.HashValue, body["ingestionKey"]);

    const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

    const snapshot = await deps.GetLocationConfigurationQuery.execute(
      facilityId,
      locationId,
      ingestionKeyHash.get(),
    );

    if (!snapshot) return new Response(null, { status: 404 });

    const configuration = Facilities.Services.LocationConfiguration.fromSnapshot(snapshot, deps);

    return Response.json(configuration.value);
  };
