import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Facilities from "+facilities";

export class MotionDetectionNotificationComposer {
  compose(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
  ): bg.MailerTemplateMessage {
    return {
      subject: v.parse(bg.MailerSubject, "PANOPTICON - motion detected"),
      html: v.parse(bg.MailerContentHtml, `${facilityId}/${locationId}`),
    };
  }
}
