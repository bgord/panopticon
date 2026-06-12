import * as bg from "@bgord/ui";
import { NavArrowDown, NavArrowUp } from "iconoir-react";
import type { MotionAlarmSnapshot } from "../../modules/facilities/value-objects/motion-alarm-snapshot";
import * as Components from "../components";
import { MotionAlarmDismiss } from "../sections/motion-alarm-dismiss";
import { MotionAlarmResolve } from "../sections/motion-alarm-resolve";

export function MotionAlarm(props: MotionAlarmSnapshot) {
  const motionAlarm = bg.useToggle({
    name: `motion-alarm-${props.id}`,
    defaultValue: ["raised", "escalated"].includes(props.status),
  });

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
        <div data-color="neutral-400" data-fs="sm">
          {/* biome-ignore lint/style/noRestrictedGlobals: reason */}
          {new Date(props.raisedAt).toLocaleString()}
        </div>

        <div data-color="neutral-300" data-fs="sm">
          {props.detector}
        </div>

        <div data-fs="xs" data-gap="3" data-ml="auto" data-stack="x">
          <div data-color="neutral-200">{props.similarity}/100%</div>
          <div data-color="neutral-300">{props.motionAlarmSimilarityThreshold}%</div>
        </div>

        {["raised", "escalated"].includes(props.status) && (
          <div data-gap="3" data-stack="x">
            <MotionAlarmResolve {...props} />
            <MotionAlarmDismiss {...props} />
          </div>
        )}

        <button className="c-button" data-variant="with-icon" onClick={motionAlarm.toggle} type="button">
          {motionAlarm.off && <NavArrowDown height={20} width={20} />}
          {motionAlarm.on && <NavArrowUp height={20} width={20} />}
        </button>
      </div>

      {motionAlarm.on && (
        <div data-gap="3" data-stack="x">
          <Components.Frame frame={props.triggerFirst} />
          <Components.Frame frame={props.triggerSecond} />
        </div>
      )}
    </li>
  );
}
