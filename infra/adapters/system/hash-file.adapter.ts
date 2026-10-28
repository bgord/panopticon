import * as bg from "@bgord/bun";
import { ImageMimeRegistry } from "./image-mime-registry";

type Dependencies = { FileInspection: bg.FileInspectionPort };

export function createHashFile(deps: Dependencies) {
  return new bg.HashFileMetadataAdapter({
    MimeRegistry: ImageMimeRegistry,
    HashContent: new bg.HashContentSha256Strategy(),
    ...deps,
  });
}
