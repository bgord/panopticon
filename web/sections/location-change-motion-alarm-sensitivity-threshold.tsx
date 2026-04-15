import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/motion-alarm-form";
import type { LocationAlarmSettingsSnapshot } from "../../modules/facilities/value-objects/location-alarm-settings-snapshot";
import { locationRoute } from "../router";

export function LocationChangeMotionAlarmSensitivityThreshold(props: LocationAlarmSettingsSnapshot) {
  const router = useRouter();

  const motionAlarmSimilarityThreshold = bg.useNumberField({
    ...Form.motionAlarmSimilarityThreshold.field,
    defaultValue: props.motionAlarmSimilarityThreshold,
  });

  const mutation = bg.useMutation({
    perform: async () =>
      fetch(
        `/api/facilities/${props.facilityId}/locations/${props.locationId}/settings/${props.id}/similarity-treshold`,
        {
          method: "PATCH",
          credentials: "include",
          headers: bg.WeakETag.fromRevision(props.revision),
          body: JSON.stringify({ motionAlarmSimilarityThreshold: motionAlarmSimilarityThreshold.value }),
        },
      ),
    onSuccess: () => router.invalidate({ filter: (route) => route.id === locationRoute.id, sync: true }),
  });

  return (
    <form data-cross="start" data-mt="5" data-stack="y" onSubmit={mutation.handleSubmit}>
      <label className="c-label" {...motionAlarmSimilarityThreshold.label.props}>
        Similarity threshold
      </label>

      <div data-gap="3" data-stack="x">
        <div data-cross="center" data-gap="2" data-main="center" data-stack="x">
          <input
            className="c-input"
            type="number"
            {...Form.motionAlarmSimilarityThreshold.pattern}
            {...motionAlarmSimilarityThreshold.input.props}
          />
          <div data-fs="sm">%</div>
        </div>

        {motionAlarmSimilarityThreshold.changed && (
          <div data-gap="3" data-stack="x">
            <button className="c-button" data-variant="secondary" type="submit">
              Change
            </button>
            <button className="c-button" onClick={motionAlarmSimilarityThreshold.clear} type="button">
              Clear
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
