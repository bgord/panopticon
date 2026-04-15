import type * as bg from "@bgord/bun";
import { and, asc, eq, lte, sql } from "drizzle-orm";
import * as v from "valibot";
import * as Facilities from "+facilities";
import { db } from "+infra/db";
import * as Schema from "+infra/schema";

type Dependencies = { Clock: bg.ClockPort };

class ListMotionAlarmsToEscalateQueryDrizzle implements Facilities.Queries.ListMotionAlarmsToEscalate {
  constructor(private readonly deps: Dependencies) {}

  async execute(): Promise<
    ReadonlyArray<Pick<Facilities.VO.MotionAlarmSnapshot, "id" | "ownerId" | "revision">>
  > {
    const result = await db
      .select({
        id: Schema.motionAlarms.id,
        ownerId: Schema.motionAlarms.ownerId,
        revision: Schema.motionAlarms.revision,
      })
      .from(Schema.motionAlarms)
      .where(
        and(
          eq(Schema.motionAlarms.status, Facilities.VO.MotionAlarmStatusEnum.raised),
          lte(
            sql`${Schema.motionAlarms.raisedAt} + ${Schema.motionAlarms.motionAlarmEscalationThreshold}`,
            this.deps.Clock.now().ms,
          ),
        ),
      )
      .orderBy(asc(Schema.motionAlarms.raisedAt));

    return result.map((row) => ({
      id: v.parse(Facilities.VO.MotionAlarmId, row.id),
      ownerId: row.ownerId,
      revision: row.revision,
    }));
  }
}

export function createListMotionAlarmsToEscalateQuery(
  deps: Dependencies,
): Facilities.Queries.ListMotionAlarmsToEscalate {
  return new ListMotionAlarmsToEscalateQueryDrizzle(deps);
}
