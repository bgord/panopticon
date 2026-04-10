import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { LocationSnapshot } from "../../modules/facilities/value-objects/location-snapshot";
import { locationRoute } from "../router";

export function LocationDisarm(props: LocationSnapshot) {
  const router = useRouter();

  const mutation = bg.useMutation({
    perform: async () =>
      fetch(`/api/facilities/${props.facilityId}/locations/${props.id}/disarm`, {
        method: "POST",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: () => router.invalidate({ filter: (route) => route.id === locationRoute.id, sync: true }),
  });

  return (
    <form onSubmit={mutation.handleSubmit}>
      <button className="c-button" data-variant="secondary" disabled={mutation.isLoading} type="submit">
        Disarm
      </button>
    </form>
  );
}
