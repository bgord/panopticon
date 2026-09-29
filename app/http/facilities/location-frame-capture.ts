import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";

type Dependencies = {
  IdProvider: bg.IdProviderPort;
  Clock: bg.ClockPort;
  CommandBus: bg.CommandBusPort<Facilities.Commands.LocationFrameCaptureCommandType>;
  TemporaryFile: bg.TemporaryFilePort;
  HashContent: bg.HashContentStrategy;
};

export const LocationFrameCapture =
  (deps: Dependencies): bg.EndpointPort =>
  async (context) => {
    const params = context.request.params();
    const form = await context.request.form();

    const facilityId = v.parse(Facilities.VO.FacilityId, params["facilityId"]);
    const locationId = v.parse(Facilities.VO.LocationId, params["locationId"]);

    const file = v.parse(v.instance(File), form.get("file"));
    const timestamp = v.parse(tools.TimestampValue, Number(form.get("timestamp")));

    const ingestionKey = v.parse(bg.HashValue, form.get("ingestionKey"));
    const ingestionKeyHash = await deps.HashContent.hash(ingestionKey);

    const extension = v.parse(tools.Extension, file.name.match(/\.([^.]+)$/)?.[1]);
    const filename = tools.Filename.fromParts(deps.IdProvider.generate(), extension);

    const temporary = await deps.TemporaryFile.write(filename, file);

    const command = bg.command(
      Facilities.Commands.LocationFrameCaptureCommand,
      {
        revision: context.middleware.revision.fromWeakETag(),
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
