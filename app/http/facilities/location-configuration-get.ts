import * as bg from "@bgord/bun";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  HashContent: bg.HashContentStrategy;
  GetLocationConfigurationQuery: Facilities.Queries.GetLocationConfiguration;
};

export const LocationConfigurationGet = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const body = await c.req.json();

  const facilityId = v.parse(Facilities.VO.FacilityId, c.req.param("facilityId"));
  const locationId = v.parse(Facilities.VO.LocationId, c.req.param("locationId"));

  const ingestionKey = v.parse(bg.HashValue, body.get("ingestionKey"));
  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const result = await deps.GetLocationConfigurationQuery.execute(
    facilityId,
    locationId,
    ingestionKeyHash.get(),
  );

  if (!result) return c.notFound();
  return c.json(result);
};
