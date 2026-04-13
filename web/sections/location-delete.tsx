import * as bg from "@bgord/ui";
import { useNavigate } from "@tanstack/react-router";
import type { LocationSnapshot } from "../../modules/facilities/value-objects/location-snapshot";

export function LocationDelete(props: LocationSnapshot) {
  const navigate = useNavigate();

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
    <form data-ml="auto" onSubmit={mutation.handleSubmit}>
      <button
        className="c-button"
        data-bg="danger-900"
        data-color="danger-400"
        data-variant="secondary"
        disabled={mutation.isLoading}
        type="submit"
      >
        Remove
      </button>
    </form>
  );
}
