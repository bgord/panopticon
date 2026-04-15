import * as bg from "@bgord/bun";
import * as v from "valibot";
import type * as Facilities from "+facilities";

export class MotionAlarmEscalationNotificationComposer {
  compose(
    facilityId: Facilities.VO.FacilityIdType,
    locationId: Facilities.VO.LocationIdType,
    motionAlarmId: Facilities.VO.MotionAlarmIdType,
  ): bg.MailerTemplateMessage {
    return {
      subject: v.parse(bg.MailerSubject, "PANOPTICON - motion alarm escalation"),
      html: v.parse(bg.MailerContentHtml, `${facilityId}/${locationId}/${motionAlarmId}`),
    };
  }
}
