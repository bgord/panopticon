import * as bg from "@bgord/bun";
import { FrameMaxSide } from "../value-objects/frame-max-side";
import { FrameMaxSize } from "../value-objects/frame-max-size";
import { FrameMimeRegistry } from "../value-objects/frame-mime-registry";

class FrameConstraintsError extends Error {
  constructor() {
    super();
    Object.setPrototypeOf(this, FrameConstraintsError.prototype);
  }
}

type FrameConstraintsConfigType = bg.ImageInfoType;

class FrameConstraintsFactory extends bg.Invariant<FrameConstraintsConfigType> {
  passes(config: FrameConstraintsConfigType) {
    if (config.height > FrameMaxSide) return false;
    if (config.width > FrameMaxSide) return false;
    if (config.size.isGreaterThan(FrameMaxSize)) return false;
    return FrameMimeRegistry.hasMime(config.mime);
  }

  message = "frame.constraints";
  error = FrameConstraintsError;
  kind = bg.InvariantFailureKind.precondition;
}

export const FrameConstraints = new FrameConstraintsFactory();
