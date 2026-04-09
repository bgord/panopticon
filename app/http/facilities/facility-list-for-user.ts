import * as tools from "@bgord/tools";
import type hono from "hono";
import type * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { FacilityListForUser: Facilities.Queries.FacilityListForUser };

export const FacilityListForUser = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const userId = c.get("user").id;

  const list = await deps.FacilityListForUser.execute(userId);

  return c.json(
    list.map((facility) => ({
      ...facility,
      createdAt: tools.DateFormatter.datetime(tools.Timestamp.fromValue(facility.createdAt)),
    })),
  );
};
