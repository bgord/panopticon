import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("LocationAlarmSettings", async () => {
  const di = await bootstrap();

  test("build new aggregate", () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [],
      di.Adapters.System,
    );

    expect(locationAlarmSettings.pullEvents()).toEqual([]);
  });

  test("create", async () => {
    using _ = spyOn(tools.Revision.prototype, "next").mockImplementation(() => mocks.revision);

    await bg.CorrelationStorage.run(mocks.correlationId, () => {
      const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.create(
        mocks.locationAlarmSettingsId,
        mocks.facilityId,
        mocks.locationId,
        mocks.userId,
        di.Adapters.System,
      );

      expect(locationAlarmSettings.pullEvents()).toEqual([mocks.GenericLocationAlarmSettingsCreatedEvent]);
    });
  });

  test("changeMotionAlarmSimilarityThreshold - LocationAlarmSettingsSimilarityThresholdHasChanged - not changed", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      di.Adapters.System,
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionThreshold,
        mocks.userId,
      ),
    ).toThrow(Facilities.Invariants.LocationAlarmSettingsSimilarityThresholdHasChanged.error);
  });

  test("changeMotionAlarmSimilarityThreshold - LocationAlarmSettingsChangeAllowed - empty", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [],
      di.Adapters.System,
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionThreshold,
        mocks.userId,
      ),
    ).toThrow(Facilities.Invariants.LocationAlarmSettingsChangeAllowed.error);
  });

  test("changeMotionAlarmSimilarityThreshold - LocationAlarmSettingsChangeAllowed - another user", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      di.Adapters.System,
    );

    expect(() =>
      locationAlarmSettings.changeMotionAlarmSimilarityThreshold(
        mocks.motionDetectionThreshold,
        mocks.anotherUserId,
      ),
    ).toThrow(Facilities.Invariants.LocationAlarmSettingsChangeAllowed.error);
  });

  test("changeMotionAlarmSimilarityThreshold - LocationAlarmSettingsSimilarityThresholdHasChanged - deduplication", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      di.Adapters.System,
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
    ).toThrow(Facilities.Invariants.LocationAlarmSettingsSimilarityThresholdHasChanged.error);
  });

  test("changeMotionAlarmSimilarityThreshold", async () => {
    const locationAlarmSettings = Facilities.Aggregates.LocationAlarmSettings.build(
      mocks.locationAlarmSettingsId,
      [mocks.GenericLocationAlarmSettingsCreatedEvent],
      di.Adapters.System,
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
});
