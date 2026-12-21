import { describe, expect, spyOn, test } from "bun:test";
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { createMotionDetector } from "+infra/adapters/facilities/motion-detector.adapter";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

const base = new Uint8Array(10_000).fill(100);

describe("MotionDetectorAdapter", async () => {
  const di = await bootstrap();
  const detector = createMotionDetector(
    { ...di.Env, type: bg.NodeEnvironmentEnum.production },
    { ...di.Adapters.System, ...di.Tools },
  );

  test("happy path - same frames", async () => {
    using _ = spyOn(di.Adapters.System.RemoteFileStorage, "getStream").mockResolvedValue(mocks.stream());
    using bunSpawn = spyOn(Bun, "spawn")
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([base]).stream() })
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([base]).stream() });

    const result = await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      detector.detect(mocks.frameObjectKey, mocks.secondFrameObjectKey, mocks.motionDetectionThreshold),
    );

    expect(result).toEqual({
      detected: false,
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, 100),
    });
    expect(bunSpawn).toHaveBeenCalledTimes(2);
    expect(bunSpawn).toHaveBeenCalledWith(
      [
        "ffmpeg",
        "-i",
        "pipe:0",
        "-frames:v",
        "1",
        "-vf",
        "scale=100:100,normalize=smoothing=0:independence=0,format=gray,gblur=sigma=1",
        "-f",
        "rawvideo",
        "pipe:1",
      ],
      { stdin: expect.any(ReadableStream), stderr: "ignore" },
    );
  });

  test("happy path - change within the pixel tolerance", async () => {
    using _ = spyOn(di.Adapters.System.RemoteFileStorage, "getStream").mockResolvedValue(mocks.stream());
    using __ = spyOn(Bun, "spawn")
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([base]).stream() })
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([new Uint8Array(10_000).fill(124)]).stream() });

    const result = await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      detector.detect(mocks.frameObjectKey, mocks.secondFrameObjectKey, mocks.motionDetectionThreshold),
    );

    expect(result).toEqual({
      detected: false,
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, 100),
    });
  });

  test("happy path - similarity equal to the threshold", async () => {
    using _ = spyOn(di.Adapters.System.RemoteFileStorage, "getStream").mockResolvedValue(mocks.stream());
    using __ = spyOn(Bun, "spawn")
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([base]).stream() })
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([new Uint8Array(base).fill(125, 0, 300)]).stream() });

    const result = await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      detector.detect(mocks.frameObjectKey, mocks.secondFrameObjectKey, mocks.motionDetectionThreshold),
    );

    expect(result).toEqual({
      detected: false,
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, 97),
    });
  });

  test("happy path - motion", async () => {
    using _ = spyOn(di.Adapters.System.RemoteFileStorage, "getStream").mockResolvedValue(mocks.stream());
    using __ = spyOn(Bun, "spawn")
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([base]).stream() })
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([new Uint8Array(base).fill(125, 0, 301)]).stream() });

    const result = await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      detector.detect(mocks.frameObjectKey, mocks.secondFrameObjectKey, mocks.motionDetectionThreshold),
    );

    expect(result).toEqual({
      detected: true,
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, 96),
    });
  });

  test("missing frame", async () => {
    using _ = spyOn(di.Adapters.System.RemoteFileStorage, "getStream").mockResolvedValue(null);
    using bunSpawn = spyOn(Bun, "spawn");

    const result = await bg.CorrelationStorage.run(mocks.correlationId, async () =>
      detector.detect(mocks.frameObjectKey, mocks.secondFrameObjectKey, mocks.motionDetectionThreshold),
    );

    expect(result).toEqual({
      detected: true,
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, 0),
    });
    expect(bunSpawn).not.toHaveBeenCalled();
  });

  test("unreadable frame", async () => {
    using _ = spyOn(di.Adapters.System.RemoteFileStorage, "getStream").mockResolvedValue(mocks.stream());
    using __ = spyOn(Bun, "spawn")
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([]).stream() })
      // @ts-expect-error Partial access
      .mockReturnValueOnce({ stdout: new Blob([]).stream() });

    await expect(async () =>
      bg.CorrelationStorage.run(mocks.correlationId, async () =>
        detector.detect(mocks.frameObjectKey, mocks.secondFrameObjectKey, mocks.motionDetectionThreshold),
      ),
    ).toThrow("motion.detector.unreadable.frame");
  });
});
