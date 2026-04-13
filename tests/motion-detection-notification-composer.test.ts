import { describe, expect, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("MotionDetectionNotificationComposer", () => {
  test("compose", () => {
    const composer = new Facilities.Services.MotionDetectionNotificationComposer();

    expect(composer.compose(mocks.facilityId, mocks.locationId)).toEqual({
      subject: v.parse(bg.MailerSubject, "PANOPTICON - motion detected"),
      html: v.parse(bg.MailerContentHtml, `${mocks.facilityId}/${mocks.locationId}`),
    });
  });
});
