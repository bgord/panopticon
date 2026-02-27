import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type hono from "hono";
import * as Facilities from "+facilities";
import type * as infra from "+infra";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusLike<Facilities.Commands.LocationFrameCaptureCommandType>;
  TemporaryFile: bg.TemporaryFilePort;
  HashContent: bg.HashContentStrategy;
};

export const LocationFrameCapture = (deps: Dependencies) => async (c: hono.Context<infra.Config>) => {
  const revision = tools.Revision.fromWeakETag(c.get("WeakETag"));
  const body = await c.req.raw.clone().formData();

  const facilityId = Facilities.VO.FacilityId.parse(c.req.param("facilityId"));
  const locationId = Facilities.VO.LocationId.parse(c.req.param("locationId"));

  const file = body.get("file") as File;
  const timestamp = tools.TimestampValue.parse(Number(body.get("timestamp")));

  const ingestionKey = bg.HashValue.parse(body.get("ingestionKey"));
  const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

  const filename = tools.Filename.fromString(file.name).withBasename(tools.Basename.parse(locationId));

  const temporary = await deps.TemporaryFile.write(filename, file);

  const command = Facilities.Commands.LocationFrameCaptureCommand.parse({
    ...bg.createCommandEnvelope(deps),
    revision,
    name: Facilities.Commands.LOCATION_FRAME_CAPTURE_COMMAND,
    payload: {
      facilityId,
      locationId,
      timestamp,
      ingestionKeyHash: ingestionKeyHash.get(),
      absoluteFilePath: temporary.get(),
    },
  } satisfies Facilities.Commands.LocationFrameCaptureCommandType);

  await deps.CommandBus.emit(command.name, command);

  return new Response();
};
