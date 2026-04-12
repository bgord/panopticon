import * as bg from "@bgord/bun";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  Clock: bg.ClockPort;
  HashContent: bg.HashContentStrategy;
  GetLocationConfigurationQuery: Facilities.Queries.GetLocationConfiguration;
};

export const LocationConfigurationGet = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
  const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));

  const ingestionKey = v.parse(bg.HashValue, c.req.query("ingestionKey"));
  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const snapshot = await deps.GetLocationConfigurationQuery.execute(
    facilityId,
    locationId,
    ingestionKeyHash.get(),
  );

  if (!snapshot) return c.notFound();

  const configuration = Facilities.Services.LocationConfiguration.fromSnapshot(snapshot, deps);

  return c.json(configuration.value);
};
