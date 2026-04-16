import * as bg from "@bgord/ui";
import { useNavigate } from "@tanstack/react-router";
import { WarningCircle } from "iconoir-react";
import type { FacilitySnapshot } from "../../modules/facilities/value-objects/facility-snapshot";
import { ButtonCancel, ButtonClose } from "../components";

export function FacilityDelete(props: FacilitySnapshot) {
  const navigate = useNavigate();
  const dialog = bg.useToggle({ name: "delete-facility" });

  const mutation = bg.useMutation({
    perform: async () =>
      fetch(`/api/facilities/${props.id}/delete`, {
        method: "DELETE",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: () => navigate({ to: "/" }),
  });

  return (
    <>
      <button
        className="c-button"
        data-bg="danger-900"
        data-color="danger-400"
        data-variant="secondary"
        onClick={dialog.enable}
        type="button"
        {...dialog.props.controller}
      >
        Remove
      </button>

      <bg.Dialog data-gap="8" data-mt="12" {...bg.Rhythm().times(50).style.width} {...dialog}>
        <div data-main="between" data-stack="x">
          <strong data-color="neutral-300">Delete facility</strong>
          <ButtonClose disabled={mutation.isLoading} onClick={dialog.disable} />
        </div>

        <div
          data-color="danger-400"
          data-cross="center"
          data-fs="sm"
          data-gap="2"
          data-lh="none"
          data-stack="x"
        >
          <WarningCircle data-size="sm" />
          This action is irreversible. Deleting <strong>{props.name}</strong> will permanently remove the
          facility and all associated locations, frames, and settings.
        </div>

        <form aria-busy={mutation.isLoading} data-gap="8" data-stack="y" onSubmit={mutation.handleSubmit}>
          <div data-cross="start" data-gap="3" data-stack="y">
            <label data-color="neutral-200" data-fs="sm" htmlFor="challenge">
              Please type <strong>delete</strong> to confirm this action.
            </label>
            <input
              className="c-input"
              id="challenge"
              name="challenge"
              pattern="delete"
              placeholder="delete"
              required
              title="Type 'delete' to proceed"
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
              Could not delete facility.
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
