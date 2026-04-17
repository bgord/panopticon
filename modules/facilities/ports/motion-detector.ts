import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export type MotionDetectorResult = {
  detected: boolean;
  similiarity: Facilities.VO.MotionDetectionSimilarityType;
};

export interface MotionDetector {
  readonly name: Facilities.VO.MotionDetectorNameType;

  detect(
    first: tools.ObjectKeyType,
    second: tools.ObjectKeyType,
    threshold: Facilities.VO.MotionDetectionSimilarityType,
  ): Promise<MotionDetectorResult>;
}
