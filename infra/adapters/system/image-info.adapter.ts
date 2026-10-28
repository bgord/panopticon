import * as bg from "@bgord/bun";
import { ImageMimeRegistry } from "./image-mime-registry";

type Dependencies = { FileInspection: bg.FileInspectionPort };

export function createImageInfo(deps: Dependencies): bg.ImageInfoPort {
  return new bg.ImageInfoAdapter({ MimeRegistry: ImageMimeRegistry, ...deps });
}
