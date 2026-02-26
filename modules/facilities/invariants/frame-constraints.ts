import * as bg from "@bgord/bun";
import * as VO from "+facilities/value-objects";

class FrameConstraintsError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FrameConstraintsError.prototype);
  }
}

type FrameConstraintsConfigType = bg.ImageInfoType;

class FrameConstraintsFactory extends bg.Invariant<FrameConstraintsConfigType> {
  passes(config: FrameConstraintsConfigType) {
    if (config.height > VO.FrameMaxSide) return false;
    if (config.width > VO.FrameMaxSide) return false;
    if (config.size.isGreaterThan(VO.FrameMaxSize)) return false;
    return VO.FrameMimeRegistry.hasMime(config.mime);
  }

  message = "frame.constraints";
  error = FrameConstraintsError;
  kind = bg.InvariantFailureKind.precondition;
}

export const FrameConstraints = new FrameConstraintsFactory();
