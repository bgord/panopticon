import { describe, expect, spyOn, test } from "bun:test";
import * as Facilities from "+facilities";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("SendEmailJobHandler", async () => {
  const di = await bootstrap();

  test("happy path", async () => {
    using send = spyOn(di.Adapters.System.Mailer, "send");

    await Facilities.JobHandlers.SendEmailJobHandler(di.Adapters.System)(mocks.GenericSendEmailJob);

    expect(send).toHaveBeenCalledWith({
      attachments: undefined,
      config: { from: di.Env.EMAIL_FROM, to: mocks.GenericSendEmailJob.payload.to },
      message: {
        subject: mocks.GenericSendEmailJob.payload.subject,
        html: mocks.GenericSendEmailJob.payload.html,
      },
    });
  });
});
