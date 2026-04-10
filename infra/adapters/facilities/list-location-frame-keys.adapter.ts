import * as tools from "@bgord/tools";
import { eq } from "drizzle-orm";
import * as v from "valibot";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class ListLocationFrameKeysQueryDrizzle implements Facilities.Queries.ListLocationFrameKeys {
  async execute(locationId: Facilities.VO.LocationIdType): Promise<Array<tools.ObjectKeyType>> {
    const frames = await db
      .select({ key: Schema.locationFrames.key })
      .from(Schema.locationFrames)
      .where(eq(Schema.locationFrames.locationId, locationId));

    return frames.map((frame) => v.parse(tools.ObjectKey, frame.key));
  }
}

export const ListLocationFrameKeysQuery = new ListLocationFrameKeysQueryDrizzle();
