import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { MotionAlarmSnapshot } from "../../modules/facilities/value-objects/motion-alarm-snapshot";
import { locationRoute } from "../router";

export function MotionAlarmDismiss(props: MotionAlarmSnapshot) {
  const router = useRouter();

  const mutation = bg.useMutation({
    perform: async () =>
      fetch(`/api/facilities/motion-alarms/${props.id}/dismiss`, {
        method: "POST",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: () => router.invalidate({ filter: (route) => route.id === locationRoute.id, sync: true }),
  });

  return (
    <form onSubmit={mutation.handleSubmit}>
      <button className="c-button" data-variant="secondary" disabled={mutation.isLoading} type="submit">
        Dismiss
      </button>
    </form>
  );
}
