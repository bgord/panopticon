import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameRetentionDurationChangeCommandType>;
};

export const LocationFrameRetentionDurationChange =
  (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
    const context = new bg.RequestContextHonoAdapter(c);
    const params = context.request.params();
    const body = await context.request.json();

    const userId = context.identity.userId() as string;
    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);
    const frameRetentionDurationDays = v.parse(
      Facilities.VO.FrameRetentionDurationDays,
      body["frameRetentionDurationDays"],
    );
    const revision = tools.Revision.fromWeakETag(context.middleware.weakETag());

    const command = bg.command(
      Facilities.Commands.LocationFrameRetentionDurationChangeCommand,
      { revision, payload: { facilityId, locationId, frameRetentionDurationDays, requesterId: userId } },
      deps,
    );

    await deps.CommandBus.emit(command);

    return new Response();
  };
