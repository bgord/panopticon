import * as bg from "@bgord/ui";
import { NavArrowDown, NavArrowUp } from "iconoir-react";
import type { LocationMotionAlarmListItem } from "../../modules/facilities/queries/list-location-motion-alarms";
import { Frame } from "../components/frame";
import { MotionAlarmDismiss } from "../sections/motion-alarm-dismiss";
import { MotionAlarmResolve } from "../sections/motion-alarm-resolve";

export function MotionAlarm(props: LocationMotionAlarmListItem) {
  const motionAlarm = bg.useToggle({
    name: `motion-alarm-${props.id}`,
    defaultValue: props.actions.resolve.available || props.actions.dismiss.available,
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

        {(props.actions.resolve.available || props.actions.dismiss.available) && (
          <div data-gap="3" data-stack="x">
            {props.actions.resolve.available && <MotionAlarmResolve {...props} />}
            {props.actions.dismiss.available && <MotionAlarmDismiss {...props} />}
          </div>
        )}

        <button className="c-button" data-variant="with-icon" onClick={motionAlarm.toggle} type="button">
          {motionAlarm.off && <NavArrowDown height={20} width={20} />}
          {motionAlarm.on && <NavArrowUp height={20} width={20} />}
        </button>
      </div>

      {motionAlarm.on && (
        <div data-gap="3" data-stack="x">
          <Frame frame={props.triggerFirst} />
          <Frame frame={props.triggerSecond} />
        </div>
      )}
    </li>
  );
}
