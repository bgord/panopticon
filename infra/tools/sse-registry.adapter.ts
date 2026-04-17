import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type * as Facilities from "+facilities";

type AcceptedEvent =
  | Facilities.Events.LocationFrameCapturedEventV2Type
  | Facilities.Events.MotionAlarmRaisedEventV2Type
  | Facilities.Events.MotionAlarmEscalatedEventType;

export function createSseRegistry(): bg.SseRegistryPort<AcceptedEvent> {
  const SseRegistry = new bg.SseRegistryAdapter<AcceptedEvent>();

  return new bg.SseRegistryWithLimitAdapter({ inner: SseRegistry, limit: tools.Int.positive(3) });
}
