import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import { registerCommandHandlers } from "+infra/register-command-handlers";
import { registerEventHandlers } from "+infra/register-event-handlers";
import * as mocks from "./mocks";

describe("MotionDetection", async () => {
  const di = await bootstrap();
  registerEventHandlers(di.Env, di);
  registerCommandHandlers(di);

  const saga = new Facilities.Sagas.MotionDetection(
    { EMAIL_FROM: di.Env.EMAIL_FROM },
    {
      ...di.Adapters.System,
      ...di.Tools,
      ...di.Adapters.Facilities,
      JobDispatcher: di.Tools.JobDispatcher,
      UserContactOHQ: di.Adapters.Auth.UserContactOHQ,
    },
  );

  test("onLocationFrameCapturedEvent - no settings", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies.use(spyOn(di.Adapters.Facilities.GetLocationAlarmSettingsQuery, "execute")).mockResolvedValue(null);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onLocationFrameCapturedEvent(mocks.GenericLocationFrameCapturedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onLocationFrameCapturedEvent - no corresponding frame", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Facilities.GetLocationAlarmSettingsQuery, "execute"))
      .mockResolvedValue(mocks.locationAlarmSettings);
    spies
      .use(spyOn(di.Adapters.Facilities.GetCorrespondingLocationFrameQuery, "execute"))
      .mockResolvedValue(null);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onLocationFrameCapturedEvent(mocks.GenericLocationFrameCapturedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onLocationFrameCapturedEvent - missing owner", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Facilities.GetLocationAlarmSettingsQuery, "execute"))
      .mockResolvedValue(mocks.locationAlarmSettings);
    spies
      .use(spyOn(di.Adapters.Facilities.GetCorrespondingLocationFrameQuery, "execute"))
      .mockResolvedValue(mocks.secondFrameObjectKey);
    spies.use(spyOn(di.Adapters.Facilities.GetLocationOwnerQuery, "execute")).mockResolvedValue(null);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onLocationFrameCapturedEvent(mocks.GenericLocationFrameCapturedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onLocationFrameCapturedEvent - no motion detected", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Facilities.GetLocationAlarmSettingsQuery, "execute"))
      .mockResolvedValue(mocks.locationAlarmSettings);
    spies
      .use(spyOn(di.Adapters.Facilities.GetCorrespondingLocationFrameQuery, "execute"))
      .mockResolvedValue(mocks.secondFrameObjectKey);
    spies.use(spyOn(di.Adapters.Facilities.GetLocationOwnerQuery, "execute")).mockResolvedValue(mocks.userId);
    spies
      .use(spyOn(di.Adapters.Facilities.MotionDetector, "detect"))
      .mockResolvedValue({ detected: false, similarity: mocks.motionDetectionNoSimilarity });

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onLocationFrameCapturedEvent(mocks.GenericLocationFrameCapturedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onLocationFrameCapturedEvent - has active motion alarm", async () => {
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Facilities.GetLocationAlarmSettingsQuery, "execute"))
      .mockResolvedValue(mocks.locationAlarmSettings);
    spies
      .use(spyOn(di.Adapters.Facilities.GetCorrespondingLocationFrameQuery, "execute"))
      .mockResolvedValue(mocks.secondFrameObjectKey);
    spies.use(spyOn(di.Adapters.Facilities.GetLocationOwnerQuery, "execute")).mockResolvedValue(mocks.userId);
    spies
      .use(spyOn(di.Adapters.Facilities.MotionDetector, "detect"))
      .mockResolvedValue({ detected: true, similarity: mocks.motionDetectionFullSimilarity });
    spies
      .use(spyOn(di.Adapters.Facilities.LocationHasActiveMotionAlarmQuery, "execute"))
      .mockResolvedValue(true);

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onLocationFrameCapturedEvent(mocks.GenericLocationFrameCapturedEvent),
    );

    expect(eventStoreSave).not.toHaveBeenCalled();
  });

  test("onLocationFrameCapturedEvent", async () => {
    const ids = new bg.IdProviderDeterministicAdapter([mocks.motionAlarmId]);
    using eventStoreSave = spyOn(di.Tools.EventStore, "save");
    using getCorrespondingLocationFrameQuery = spyOn(
      di.Adapters.Facilities.GetCorrespondingLocationFrameQuery,
      "execute",
    ).mockResolvedValue(mocks.secondFrameObjectKey);
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Facilities.GetLocationAlarmSettingsQuery, "execute"))
      .mockResolvedValue(mocks.locationAlarmSettings);
    spies.use(spyOn(di.Adapters.Facilities.GetLocationOwnerQuery, "execute")).mockResolvedValue(mocks.userId);
    spies
      .use(spyOn(di.Adapters.Facilities.MotionDetector, "detect"))
      .mockResolvedValue({ detected: true, similarity: mocks.motionDetectionFullSimilarity });
    spies
      .use(spyOn(di.Adapters.Facilities.LocationHasActiveMotionAlarmQuery, "execute"))
      .mockResolvedValue(false);
    spies.use(spyOn(di.Adapters.System.IdProvider, "generate").mockReturnValue(ids.generate()));

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onLocationFrameCapturedEvent(mocks.GenericLocationFrameCapturedEvent),
    );

    expect(getCorrespondingLocationFrameQuery).toHaveBeenCalledWith(
      mocks.locationId,
      mocks.frameObjectKey,
      mocks.T0.subtract(
        tools.Duration.Minutes(
          mocks.frameCaptureIntervalMinutes * Facilities.Aggregates.LocationAlarmSettings.LOOKBACK_MULTIPLIER,
        ),
      ).ms,
      mocks.T0.ms,
    );
    expect(eventStoreSave).toHaveBeenCalledWith([mocks.GenericMotionAlarmRaisedNowEvent]);
  });

  test("onMotionAlarmRaisedEvent - no contact", async () => {
    using _ = spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(undefined);
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onMotionAlarmRaisedEvent(mocks.GenericMotionAlarmRaisedEvent),
    );

    expect(enqueue).not.toHaveBeenCalled();
  });

  test("onMotionAlarmRaisedEvent", async () => {
    using _ = spyOn(di.Adapters.Auth.UserContactOHQ, "getPrimary").mockResolvedValue(mocks.contact);
    using enqueue = spyOn(di.Tools.JobDispatcher, "enqueue");

    await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      saga.onMotionAlarmRaisedEvent(mocks.GenericMotionAlarmRaisedEvent),
    );

    expect(enqueue).toHaveBeenCalledWith(mocks.SendEmailJobMotionDetected);
  });
});
