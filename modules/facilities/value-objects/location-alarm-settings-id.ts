import * as bg from "@bgord/bun";
import * as v from "valibot";

// Stryker disable next-line StringLiteral
export const LocationAlarmSettingsId = v.pipe(bg.UUID, v.brand("LocationAlarmSettingsId"));
export type LocationAlarmSettingsIdType = v.InferOutput<typeof LocationAlarmSettingsId>;
