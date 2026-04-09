import * as tools from "@bgord/tools";
import { eq } from "drizzle-orm";
import type * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

class GetLocationCountPerFacilityQueryDrizzle implements Facilities.Queries.GetLocationCountPerFacility {
  async execute(facilityId: Facilities.VO.FacilityIdType): Promise<tools.IntegerNonNegativeType> {
    const result = await db.$count(Schema.locations, eq(Schema.locations.facilityId, facilityId));

    return tools.Int.nonNegative(result);
  }
}

export const GetLocationCountPerFacilityQuery = new GetLocationCountPerFacilityQueryDrizzle();
