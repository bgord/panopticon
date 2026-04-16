import * as bg from "@bgord/ui";
import { useNavigate } from "@tanstack/react-router";
import { WarningCircle } from "iconoir-react";
import type { LocationSnapshot } from "../../modules/facilities/value-objects/location-snapshot";
import { ButtonCancel, ButtonClose } from "../components";

export function LocationDelete(props: LocationSnapshot) {
  const navigate = useNavigate();
  const dialog = bg.useToggle({ name: "delete-location" });

  const mutation = bg.useMutation({
    perform: async () =>
      fetch(`/api/facilities/${props.facilityId}/locations/${props.id}/delete`, {
        method: "DELETE",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: () => navigate({ to: "/facility/$facilityId", params: { facilityId: props.facilityId } }),
  });

  return (
    <>
      <button
        className="c-button"
        data-bg="danger-900"
        data-color="danger-400"
        data-ml="auto"
        data-variant="secondary"
        onClick={dialog.enable}
        type="button"
        {...dialog.props.controller}
      >
        Remove
      </button>

      <bg.Dialog data-gap="8" data-mt="12" {...bg.Rhythm().times(50).style.width} {...dialog}>
        <div data-main="between" data-stack="x">
          <strong data-color="neutral-300">Delete location</strong>
          <ButtonClose disabled={mutation.isLoading} onClick={dialog.disable} />
        </div>

        <div data-color="danger-400" data-cross="center" data-fs="sm" data-gap="2" data-stack="x">
          <WarningCircle data-size="sm" />
          This will permanently delete <strong>{props.name}</strong> and all its captured frames.
        </div>

        <form aria-busy={mutation.isLoading} data-gap="8" data-stack="y" onSubmit={mutation.handleSubmit}>
          <div data-cross="start" data-gap="3" data-stack="y">
            <label data-color="neutral-200" data-fs="sm" htmlFor="challenge">
              Please type <strong>delete</strong> to confirm.
            </label>
            <input
              className="c-input"
              id="challenge"
              name="challenge"
              pattern="delete"
              placeholder="delete"
              required
              title="You must type 'delete' to enable the button"
              type="text"
              {...bg.Autocomplete.off}
            />
          </div>

          {mutation.isError && (
            <output
              aria-live="assertive"
              data-bg="neutral-700"
              data-color="danger-400"
              data-cross="center"
              data-fs="sm"
              data-gap="3"
              data-mt="3"
              data-p="3"
              data-stack="x"
            >
              <WarningCircle data-size="md" />
              Failed to remove location. Please try again.
            </output>
          )}

          <div data-gap="5" data-main="end" data-stack="x">
            <ButtonCancel onClick={dialog.disable} />

            <button
              className="c-button"
              data-bg="danger-900"
              data-color="danger-400"
              data-variant="primary"
              disabled={mutation.isLoading}
              type="submit"
            >
              Delete
            </button>
          </div>
        </form>
      </bg.Dialog>
    </>
  );
}
