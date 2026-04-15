import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("MotionAlarmEscalationNotificationComposer", () => {
  test("compose", () => {
    const composer = new Facilities.Services.MotionAlarmEscalationNotificationComposer();

    expect(composer.compose(mocks.facilityId, mocks.locationId, mocks.motionAlarmId)).toEqual({
      subject: v.parse(bg.MailerSubject, "PANOPTICON - motion alarm escalation"),
      html: v.parse(bg.MailerContentHtml, `${mocks.facilityId}/${mocks.locationId}/${mocks.motionAlarmId}`),
    });
  });
});
