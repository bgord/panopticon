import type * as Facilities from "+facilities";

export interface GetCorrespondingLocationFrame {
  execute(
    locationId: Facilities.VO.LocationIdType,
    frameCaptureIntervalMinutes: Facilities.VO.FrameCaptureIntervalMinutesType,
    key: Facilities.VO.FrameSnapshot["key"],
  ): Promise<Pick<Facilities.VO.FrameSnapshot, "key" | "capturedAt"> | null>;
}
