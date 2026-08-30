import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/facility-create.form";
import { homeRoute } from "../router";

export function FacilityCreate() {
  const router = useRouter();

  const facilityName = bg.useTextField(Form.facilityName.field);

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/facilities/create", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ facilityName: facilityName.value }),
      }),
    onSuccess: async (_, context) => {
      await router.invalidate({ filter: (r) => r.id === homeRoute.id, sync: true });
      bg.Fields.clearAll([facilityName]);
      context.form?.reset();
    },
  });

  return (
    <form data-gap="2" data-stack="y" onSubmit={mutation.handleSubmit}>
      <div data-cross="center" data-gap="3" data-stack="x">
        <label className="c-label" data-m="0" {...facilityName.label.props}>
          Facility name
        </label>
        <input
          className="c-input"
          placeholder="Home"
          {...bg.Form.input(Form.facilityName.pattern)}
          {...facilityName.input.props}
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
        {facilityName.changed && (
          <button
            className="c-button"
            data-variant="bare"
            onClick={bg.exec([facilityName.clear, mutation.reset])}
            type="button"
          >
            Clear
          </button>
        )}
      </div>

      {mutation.isError && (
        <output data-color="danger-400" data-fs="sm">
          Could not create a facility
        </output>
      )}
    </form>
  );
}
