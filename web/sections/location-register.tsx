import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Copy, InfoCircle } from "iconoir-react";
import { useState } from "react";
import { Form } from "../../app/services/location-create.form";
import type { FacilitySnapshot } from "../../modules/facilities/value-objects/facility-snapshot";
import { facilityRoute } from "../router";

export function LocationRegister(props: FacilitySnapshot) {
  const router = useRouter();

  const [ingestionKey, setIngestionKey] = useState(null);
  const locationName = bg.useTextField(Form.locationName.field);

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/facilities/${props.id}/locations/register`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ locationName: locationName.value }),
      }),
    onSuccess: async (response, context) => {
      const json = await response.json();
      setIngestionKey(json.ingestionKey);

      await router.invalidate({ filter: (r) => r.id === facilityRoute.id, sync: true });
      bg.Fields.clearAll([locationName]);
      context.form?.reset();
    },
  });

  return (
    <form data-gap="2" data-stack="y" onSubmit={mutation.handleSubmit}>
      <div data-cross="center" data-gap="3" data-stack="x">
        <label className="c-label" data-m="0" {...locationName.label.props}>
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

      {mutation.isDone && ingestionKey && (
        <div data-bg="positive-800" data-gap="3" data-mt="3" data-p="5" data-stack="y">
          <div data-cross="center" data-gap="3" data-stack="x">
            <InfoCircle height={20} width={20} />
            Copy the location ingestion key
          </div>

          <div data-cross="center" data-gap="5" data-stack="x">
            <div>{ingestionKey}</div>
            <button
              className="c-button"
              onClick={() => bg.Clipboard.copy({ text: ingestionKey })}
              type="button"
            >
              <Copy height={20} width={20} />
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
