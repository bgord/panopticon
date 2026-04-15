import type { MotionAlarmSnapshot } from "../../modules/facilities/value-objects/motion-alarm-snapshot";
import * as Components from "../components";
import * as Sections from "../sections";

export function MotionAlarm(props: MotionAlarmSnapshot) {
  return (
    <li
      data-bct="neutral-700"
      data-bst="solid"
      data-bwt="hairline"
      data-gap="3"
      data-pt="2"
      data-stack="y"
      key={props.id}
    >
      <div data-cross="center" data-gap="5" data-pr="5" data-stack="x">
        <div className="c-badge" data-variant="secondary">
          {props.status}
        </div>
        <div data-fs="sm">
          {/* biome-ignore lint/style/noRestrictedGlobals: reason */}
          {new Date(props.raisedAt).toLocaleString()}
        </div>

        <div data-fs="sm" data-ml="auto">
          {props.similarity}/100% | {props.motionAlarmSimilarityThreshold}%
        </div>

        {["raised", "escalated"].includes(props.status) && (
          <div data-gap="3" data-stack="x">
            <Sections.MotionAlarmResolve {...props} />
            <Sections.MotionAlarmDismiss {...props} />
          </div>
        )}
      </div>

      <div data-gap="3" data-stack="x">
        <Components.Frame frame={props.triggerFirst} />
        <Components.Frame frame={props.triggerSecond} />
      </div>
    </li>
  );
}
