import * as tools from "@bgord/tools";
import { and, eq, lte } from "drizzle-orm";
import * as v from "valibot";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListExpiredLocationFramesQueryDrizzle implements Facilities.Queries.ListExpiredLocationFrames {
  async execute(
    locationId: Facilities.VO.LocationIdType,
    cutoff: tools.TimestampValueType,
    limit: tools.IntegerPositiveType,
  ): Promise<Array<tools.ObjectKeyType>> {
    const frames = await db
      .select({ key: Schema.locationFrames.key })
      .from(Schema.locationFrames)
      .where(
        and(eq(Schema.locationFrames.locationId, locationId), lte(Schema.locationFrames.capturedAt, cutoff)),
      )
      .limit(limit);

    return frames.map((frame) => v.parse(tools.ObjectKey, frame.key));
  }
}

export const ListExpiredLocationFramesQuery = new ListExpiredLocationFramesQueryDrizzle();
