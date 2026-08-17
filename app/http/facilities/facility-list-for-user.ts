import type * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

type Dependencies = { ListFacilitiesForUserQuery: Facilities.Queries.ListFacilitiesForUser };

export const FacilityListForUser =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const userId = context.identity.authenticatedUserId();

    const list = await deps.ListFacilitiesForUserQuery.execute(userId);

    return Response.json(
      list.map((facility) => ({
        ...facility,
        createdAt: tools.DateFormatter.datetime(tools.Timestamp.fromValueSafe(facility.createdAt)),
      })),
    );
  };
