import * as tools from "@bgord/tools";
import { and, desc, eq, gte, lt, ne } from "drizzle-orm";
import * as v from "valibot";
import type * as Facilities from "+facilities";
import type { GetCorrespondingLocationFrame } from "+facilities/queries/get-corresponding-location-frame";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetCorrespondingLocationFrameQueryDrizzle implements GetCorrespondingLocationFrame {
  async execute(
    locationId: Facilities.VO.LocationIdType,
    key: tools.ObjectKeyType,
    minTimestamp: tools.TimestampValueType,
    maxTimestamp: tools.TimestampValueType,
  ): Promise<tools.ObjectKeyType | null> {
    const result = await db
      .select({ key: Schema.locationFrames.key })
      .from(Schema.locationFrames)
      .where(
        and(
          eq(Schema.locationFrames.locationId, locationId),
          ne(Schema.locationFrames.key, key),
          gte(Schema.locationFrames.capturedAt, minTimestamp),
          lt(Schema.locationFrames.capturedAt, maxTimestamp),
        ),
      )
      .orderBy(desc(Schema.locationFrames.capturedAt))
      .limit(1);

    return result[0] ? v.parse(tools.ObjectKey, result[0].key) : null;
  }
}

export const GetCorrespondingLocationFrameQuery = new GetCorrespondingLocationFrameQueryDrizzle();
