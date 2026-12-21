import { describe, expect, test } from "bun:test";
import * as Facilities from "+facilities";
import * as mocks from "./mocks";

describe("LOCATION_FRAME_CAPTURED_EVENT", () => {
  test("upcaster - v1 to v2", () => {
    const payload = Facilities.Events.LocationFrameCapturedEventUpcaster.config.upcast(
      mocks.GenericLocationFrameCapturedEvent.payload,
    );

    expect(payload).toEqual(mocks.GenericLocationFrameCapturedEvent.payload);
  });
});
