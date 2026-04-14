import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import sharp from "sharp";
import type * as Facilities from "+facilities";
import type { EnvironmentResultType } from "+infra/env";

type Dependencies = { RemoteFileStorage: bg.RemoteFileStoragePort };

class MotionDetectorSharpAdapter implements Facilities.Ports.MotionDetector {
  constructor(private readonly deps: Dependencies) {}

  async detect(
    current: tools.ObjectKeyType,
    previous: tools.ObjectKeyType,
    threshold: Facilities.VO.MotionDetectionSimilarityThresholdType,
  ): Promise<boolean> {
    const currentStream = await this.deps.RemoteFileStorage.getStream(current);
    const previousStream = await this.deps.RemoteFileStorage.getStream(previous);

    if (!(currentStream && previousStream)) return false;

    const currentPixels = await new Response(currentStream)
      .arrayBuffer()
      .then((buffer) => sharp(Buffer.from(buffer)).raw().toBuffer());

    const previousPixels = await new Response(previousStream)
      .arrayBuffer()
      .then((buffer) => sharp(Buffer.from(buffer)).raw().toBuffer());

    if (currentPixels.length !== previousPixels.length) return true;

    let pixelDifference = 0;

    for (let i = 0; i < currentPixels.length; i++) {
      pixelDifference += Math.abs((currentPixels[i] as number) - (previousPixels[i] as number));
    }

    const similarity = (1 - pixelDifference / (currentPixels.length * 255)) * 100;

    return similarity < threshold;
  }
}

class MotionDetectorDeterministic implements Facilities.Ports.MotionDetector {
  constructor(private readonly value: boolean) {}

  async detect(
    _current: tools.ObjectKeyType,
    _previous: tools.ObjectKeyType,
    _threshold: Facilities.VO.MotionDetectionSimilarityThresholdType,
  ): Promise<boolean> {
    return this.value;
  }
}

export function createMotionDetector(Env: EnvironmentResultType, deps: Dependencies) {
  return {
    [bg.NodeEnvironmentEnum.local]: new MotionDetectorDeterministic(false),
    [bg.NodeEnvironmentEnum.test]: new MotionDetectorDeterministic(false),
    [bg.NodeEnvironmentEnum.staging]: new MotionDetectorDeterministic(false),
    [bg.NodeEnvironmentEnum.production]: new MotionDetectorSharpAdapter(deps),
  }[Env.type];
}
