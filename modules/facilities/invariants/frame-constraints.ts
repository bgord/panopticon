import * as bg from "@bgord/bun";
import * as Facilities from "+facilities";

class FrameConstraintsError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FrameConstraintsError.prototype);
  }
}

type FrameConstraintsConfigType = bg.ImageInfoType;

class FrameConstraintsFactory extends bg.Invariant<FrameConstraintsConfigType> {
  passes(config: FrameConstraintsConfigType) {
    if (config.height > Facilities.VO.FrameMaxSide) return false;
    if (config.width > Facilities.VO.FrameMaxSide) return false;
    if (config.size.isGreaterThan(Facilities.VO.FrameMaxSize)) return false;
    return Facilities.VO.FrameMimeRegistry.hasMime(config.mime);
  }

  message = "frame.constraints";
  error = FrameConstraintsError;
  kind = bg.InvariantFailureKind.precondition;
}

export const FrameConstraints = new FrameConstraintsFactory();
