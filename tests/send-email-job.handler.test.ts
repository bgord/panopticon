import { describe, expect, spyOn, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SendEmailJobHandler", async () => {
  const di = await bootstrap();

  test("MotionDetectionNotificationComposer", async () => {
    using send = spyOn(di.Adapters.System.Mailer, "send");

    await Facilities.JobHandlers.SendEmailJobHandler(di.Adapters.System)(mocks.SendEmailJobMotionDetected);

    expect(send).toHaveBeenCalledWith({
      attachments: undefined,
      config: { from: di.Env.EMAIL_FROM, to: mocks.SendEmailJobMotionDetected.payload.to },
      message: {
        subject: mocks.SendEmailJobMotionDetected.payload.subject,
        html: mocks.SendEmailJobMotionDetected.payload.html,
      },
    });
  });

  test("MotionAlarmEscalationNotificationComposer", async () => {
    using send = spyOn(di.Adapters.System.Mailer, "send");

    await Facilities.JobHandlers.SendEmailJobHandler(di.Adapters.System)(
      mocks.SendEmailJobMotionAlarmEscalated,
    );

    expect(send).toHaveBeenCalledWith({
      attachments: undefined,
      config: { from: di.Env.EMAIL_FROM, to: mocks.SendEmailJobMotionAlarmEscalated.payload.to },
      message: {
        subject: mocks.SendEmailJobMotionAlarmEscalated.payload.subject,
        html: mocks.SendEmailJobMotionAlarmEscalated.payload.html,
      },
    });
  });
});
