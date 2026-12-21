import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import * as Facilities from "+facilities";
import type { EnvironmentResultType } from "+infra/env";

type Dependencies = {
  RemoteFileStorage: bg.RemoteFileStoragePort;
  Logger: bg.LoggerPort;
  Clock: bg.ClockPort;
};

const ZERO_SIMILARITY = v.parse(Facilities.VO.MotionDetectionSimilarity, 0);
const FULL_SIMILARITY = v.parse(Facilities.VO.MotionDetectionSimilarity, 0);

const FRAME_SIDE = 100;
const PIXELS = FRAME_SIDE * FRAME_SIDE;
const PIXEL_TOLERANCE = 25;

// Normalization evens out exposure changes, blur evens out sensor noise
const FILTERS = [
  `scale=${FRAME_SIDE}:${FRAME_SIDE}`,
  "normalize=smoothing=0:independence=0",
  "format=gray",
  "gblur=sigma=1",
].join(",");

const MotionDetectorError = { UnreadableFrame: "motion.detector.unreadable.frame" };

class MotionDetectorAdapter implements Facilities.Ports.MotionDetector {
  readonly name = v.parse(Facilities.VO.MotionDetectorName, "ffmpeg_v1");

  constructor(private readonly deps: Dependencies) {}

  async detect(
    current: tools.ObjectKeyType,
    previous: tools.ObjectKeyType,
    threshold: Facilities.VO.MotionDetectionSimilarityType,
  ): Promise<Facilities.Ports.MotionDetectorResult> {
    const currentStream = await this.deps.RemoteFileStorage.getStream(current);
    const previousStream = await this.deps.RemoteFileStorage.getStream(previous);

    if (!(currentStream && previousStream)) return { detected: true, similarity: ZERO_SIMILARITY };

    const [currentPixels, previousPixels] = await Promise.all([
      this.decode(currentStream),
      this.decode(previousStream),
    ]);

    const unchanged = currentPixels.filter(
      (pixel, index) => Math.abs(pixel - previousPixels[index]!) < PIXEL_TOLERANCE,
    ).length;

    const similarity = new tools.RoundingDownStrategy().round((unchanged / PIXELS) * 100);

    return {
      detected: similarity < threshold,
      similarity: v.parse(Facilities.VO.MotionDetectionSimilarity, similarity),
    };
  }

  private async decode(frame: ReadableStream): Promise<Uint8Array> {
    const decoder = Bun.spawn(
      ["ffmpeg", "-i", "pipe:0", "-frames:v", "1", "-vf", FILTERS, "-f", "rawvideo", "pipe:1"],
      { stdin: frame, stderr: "ignore" },
    );

    const pixels = await new Response(decoder.stdout).bytes();

    if (pixels.length !== PIXELS) throw new Error(MotionDetectorError.UnreadableFrame);

    return pixels;
  }
}

class MotionDetectorDeterministic implements Facilities.Ports.MotionDetector {
  readonly name = v.parse(Facilities.VO.MotionDetectorName, "deterministic");

  constructor(private readonly result: Facilities.Ports.MotionDetectorResult) {}

  async detect(
    _current: tools.ObjectKeyType,
    _previous: tools.ObjectKeyType,
    _threshold: Facilities.VO.MotionDetectionSimilarityType,
  ): Promise<Facilities.Ports.MotionDetectorResult> {
    return this.result;
  }
}

class MotionDetectorWithLogger implements Facilities.Ports.MotionDetector {
  readonly name: Facilities.VO.MotionDetectorNameType;

  constructor(
    private readonly deps: {
      Logger: bg.LoggerPort;
      inner: Facilities.Ports.MotionDetector;
      Clock: bg.ClockPort;
    },
  ) {
    this.name = deps.inner.name;
  }

  async detect(
    current: tools.ObjectKeyType,
    previous: tools.ObjectKeyType,
    threshold: Facilities.VO.MotionDetectionSimilarityType,
  ): Promise<Facilities.Ports.MotionDetectorResult> {
    const stopwatch = new bg.Stopwatch(this.deps);
    const result = await this.deps.inner.detect(current, previous, threshold);

    this.deps.Logger.info({
      message: "Motion detection result",
      component: "infra",
      operation: "motion_detector_detect",
      metadata: { result, current, previous, threshold, duration: stopwatch.stop() },
      correlationId: bg.CorrelationStorage.get(),
    });

    return result;
  }
}

export function createMotionDetector(Env: EnvironmentResultType, deps: Dependencies) {
  const inner = new MotionDetectorAdapter(deps);

  return {
    [bg.NodeEnvironmentEnum.local]: new MotionDetectorDeterministic({
      detected: true,
      similarity: FULL_SIMILARITY,
    }),
    [bg.NodeEnvironmentEnum.test]: new MotionDetectorDeterministic({
      detected: false,
      similarity: ZERO_SIMILARITY,
    }),
    [bg.NodeEnvironmentEnum.staging]: new MotionDetectorDeterministic({
      detected: false,
      similarity: ZERO_SIMILARITY,
    }),
    [bg.NodeEnvironmentEnum.production]: new MotionDetectorWithLogger({ inner, ...deps }),
  }[Env.type];
}
