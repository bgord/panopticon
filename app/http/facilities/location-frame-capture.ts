import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameCaptureCommandType>;
  TemporaryFile: bg.TemporaryFilePort;
  HashContent: bg.HashContentStrategy;
};

export const LocationFrameCapture = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const context = new bg.RequestContextHonoAdapter(c);
  const params = context.request.params();

  const body = await c.req.raw.clone().formData();

  const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
  const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

  const file = body.get("file") as File;
  const timestamp = v.parse(tools.TimestampValue, Number(body.get("timestamp")));

  const ingestionKey = v.parse(bg.HashValue, body.get("ingestionKey"));
  const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));

  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const filename = tools.Filename.fromString(file.name).withBasename(
    v.parse(tools.Basename, deps.IdProvider.generate()),
  );

  const temporary = await deps.TemporaryFile.write(filename, file);

  const command = bg.command(
    Facilities.Commands.LocationFrameCaptureCommand,
    {
      revision,
      payload: {
        facilityId,
        locationId,
        timestamp,
        ingestionKeyHash: ingestionKeyHash.get(),
        absoluteFilePath: temporary.get(),
      },
    },
    deps,
  );

  await deps.CommandBus.emit(command);

  return new Response();
};
