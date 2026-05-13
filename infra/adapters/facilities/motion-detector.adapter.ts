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

class MotionDetectorAdapter implements Facilities.Ports.MotionDetector {
  readonly name = v.parse(Facilities.VO.MotionDetectorName, "bun_v1");

  constructor(private readonly deps: Dependencies) {}

  async detect(
    current: tools.ObjectKeyType,
    previous: tools.ObjectKeyType,
    threshold: Facilities.VO.MotionDetectionSimilarityType,
  ): Promise<Facilities.Ports.MotionDetectorResult> {
    const currentStream = await this.deps.RemoteFileStorage.getStream(current);
    const previousStream = await this.deps.RemoteFileStorage.getStream(previous);

    if (!(currentStream && previousStream)) return { detected: true, similiarity: ZERO_SIMILARITY };

    const preprocess = async (stream: ReadableStream) => {
      const bytes = await new Response(stream).bytes();

      return new Bun.Image(bytes)
        .resize(100, 100, { fit: "fill" })
        .modulate({ saturation: 0 })
        .webp({ quality: 100 })
        .bytes();
    };

    const currentPixels = await preprocess(currentStream);
    const previousPixels = await preprocess(previousStream);

    let pixelDifference = 0;
    const len = Math.min(currentPixels.length, previousPixels.length);

    for (let i = 0; i < len; i++) {
      const diff = Math.abs(currentPixels[i]! - previousPixels[i]!);
      pixelDifference += diff < 10 ? 0 : diff;
    }

    const similarity = new tools.RoundingDownStrategy().round((1 - pixelDifference / (len * 255)) * 100);

    return {
      detected: similarity < threshold,
      similiarity: v.parse(Facilities.VO.MotionDetectionSimilarity, similarity),
    };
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
      similiarity: FULL_SIMILARITY,
    }),
    [bg.NodeEnvironmentEnum.test]: new MotionDetectorDeterministic({
      detected: false,
      similiarity: ZERO_SIMILARITY,
    }),
    [bg.NodeEnvironmentEnum.staging]: new MotionDetectorDeterministic({
      detected: false,
      similiarity: ZERO_SIMILARITY,
    }),
    [bg.NodeEnvironmentEnum.production]: new MotionDetectorWithLogger({ inner, ...deps }),
  }[Env.type];
}
