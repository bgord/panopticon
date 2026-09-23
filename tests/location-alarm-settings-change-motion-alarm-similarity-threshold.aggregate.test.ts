import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationAlarmSettings.changeMotionAlarmSimilarityThreshold", async () => {
  const di = await bootstrap();
  const deps = { ...di.Adapters.System, ...di.Tools };

  test("happy path", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionNoSimilarity,
        mocks.userId,
      ),
    );

    expect(locationAlarmSettings.pullEvents()).toEqual([
      mocks.GenericLocationAlarmSettingsSimilarityThresholdChangedEvent,
    ]);
  });

  test("LocationAlarmSettingsSimilarityThresholdHasChanged - not changed", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      deps,
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionThreshold,
        mocks.userId,
      ),
    ).toThrow("location.alarm.settings.similarity.threshold.has.changed");
  });

  test("LocationAlarmSettingsChangeAllowed - empty", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [],
      deps,
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionThreshold,
        mocks.userId,
      ),
    ).toThrow("location.alarm.settings.change.allowed.error");
  });

  test("LocationAlarmSettingsChangeAllowed - another user", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      deps,
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionThreshold,
        mocks.anotherUserId,
      ),
    ).toThrow("location.alarm.settings.change.allowed.error");
  });

  test("LocationAlarmSettingsSimilarityThresholdHasChanged - deduplication", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      deps,
    );

    await bg.CorrelationStorage.run(mocks.correlationId, () =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionNoSimilarity,
        mocks.userId,
      ),
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionNoSimilarity,
        mocks.userId,
      ),
    ).toThrow("location.alarm.settings.similarity.threshold.has.changed");
  });
});
