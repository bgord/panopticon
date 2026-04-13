import type * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import sharp from "sharp";
import type * as Facilities from "+facilities";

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

export function createMotionDetector(deps: Dependencies) {
  return new MotionDetectorSharpAdapter(deps);
}
