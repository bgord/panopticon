import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const MotionAlarmId = v.pipe(bg.UUID, v.brand("MotionAlarmId"));

export type MotionAlarmIdType = v.InferOutput<typeof MotionAlarmId>;
