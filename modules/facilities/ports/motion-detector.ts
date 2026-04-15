import type * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

export interface MotionDetector {
  detect(
    first: tools.ObjectKeyType,
    second: tools.ObjectKeyType,
    threshold: Facilities.VO.MotionDetectionSimilarityType,
  ): Promise<{ detected: boolean; similiarity: Facilities.VO.MotionDetectionSimilarityType }>;
}
