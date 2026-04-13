import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/location-create.form";
import type { LocationSnapshot } from "../../modules/facilities/value-objects/location-snapshot";
import { locationRoute } from "../router";

export function LocationChangeFrameRetentionDurationDays(props: LocationSnapshot) {
  const router = useRouter();

  const frameRetentionDurationDays = bg.useNumberField({
    ...Form.frameRetentionDurationDays.field,
    defaultValue: props.frameRetentionDurationDays,
  });

  const mutation = bg.useMutation({
    perform: async () =>
      fetch(`/api/facilities/${props.facilityId}/locations/${props.id}/frame-retention-duration-change`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
        body: JSON.stringify({ frameRetentionDurationDays: frameRetentionDurationDays.value }),
      }),
    onSuccess: () => router.invalidate({ filter: (route) => route.id === locationRoute.id, sync: true }),
  });

  return (
    <form data-cross="start" data-mt="5" data-stack="y" onSubmit={mutation.handleSubmit}>
      <label className="c-label" {...frameRetentionDurationDays.label.props}>
        Retention duration
      </label>

      <div data-gap="3" data-stack="x">
        <div data-cross="center" data-gap="2" data-main="center" data-stack="x">
          <input
            className="c-input"
            type="number"
            {...Form.frameRetentionDurationDays.pattern}
            {...frameRetentionDurationDays.input.props}
          />
          <div data-fs="sm">days</div>
        </div>

        {frameRetentionDurationDays.changed && (
          <div data-gap="3" data-stack="x">
            <button className="c-button" data-variant="secondary" type="submit">
              Change
            </button>
            <button className="c-button" onClick={frameRetentionDurationDays.clear} type="button">
              Clear
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
