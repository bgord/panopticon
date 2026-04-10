import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/location-create.form";
import type { FacilitySnapshot } from "../../modules/facilities/value-objects/facility-snapshot";
import { facilityRoute } from "../router";

export function LocationRegister(props: FacilitySnapshot) {
  const router = useRouter();

  const locationName = bg.useTextField(Form.locationName.field);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/facilities/${props.id}/locations/register`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ locationName: locationName.value }),
      }),
    onSuccess: (_, context) => {
      router.invalidate({ filter: (r) => r.id === facilityRoute.id, sync: true });
      bg.Fields.clearAll([locationName]);
      context.form?.reset();
    },
  });

  return (
    <form data-gap="2" data-stack="y" onSubmit={mutation.handleSubmit}>
      <div data-cross="center" data-gap="3" data-stack="x">
        <label className="c-label" data-m="0">
          Location name
        </label>
        <input
          className="c-input"
          placeholder="Home"
          {...bg.Form.input(Form.locationName.pattern)}
          {...locationName.input.props}
        />

        <button
          className="c-button"
          data-ml="2"
          data-variant="primary"
          disabled={mutation.isLoading}
          type="submit"
        >
          Create
        </button>
        {locationName.changed && (
          <button
            className="c-button"
            data-variant="bare"
            onClick={bg.exec([locationName.clear, mutation.reset])}
            type="button"
          >
            Clear
          </button>
        )}
      </div>

      {mutation.isError && (
        <output data-color="danger-400" data-fs="sm">
          Could not create a location
        </output>
      )}
    </form>
  );
}
