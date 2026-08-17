import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import type * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = { ListFacilitiesForUserQuery: Facilities.Queries.ListFacilitiesForUser };

export const FacilityListForUser = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);

  const userId = context.identity.userId() as bg.UUIDType;

  const list = await deps.ListFacilitiesForUserQuery.execute(userId);

  return Response.json(
    list.map((facility) => ({
      ...facility,
      createdAt: tools.DateFormatter.datetime(tools.Timestamp.fromValueSafe(facility.createdAt)),
    })),
  );
};
