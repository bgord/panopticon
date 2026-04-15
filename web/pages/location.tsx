import * as bg from "@bgord/ui";
import { Link, useRouter } from "@tanstack/react-router";
import { Copy, NavArrowDown, NavArrowUp, VideoCamera } from "iconoir-react";
import { useEffect } from "react";
import * as Components from "../components";
import { locationRoute } from "../router";
import * as Sections from "../sections";

export function Location() {
  const router = useRouter();
  const { locationFrames, locationMotionAlarms } = locationRoute.useLoaderData();
  const config = bg.useToggle({ name: "config" });
  const motionAlarms = bg.useToggle({ name: "motion-alarms" });

  // biome-ignore lint: lint/correctness/useExhaustiveDependencies
  useEffect(() => {
    const source = new EventSource(`/api/sse/${locationFrames?.location.id}`);

    const refresh = () => router.invalidate({ filter: (route) => route.id === locationRoute.id, sync: true });
    const alarm = () => bg.exec([refresh, motionAlarms.enable]);

    source.addEventListener("LOCATION_FRAME_CAPTURED_EVENT", refresh);
    source.addEventListener("MOTION_ALARM_RAISED_EVENT", alarm);
    source.addEventListener("MOTION_ALARM_ESCALATED_EVENT", alarm);

    return () => source.close();
  }, []);

  if (!locationFrames) {
    return (
      <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
        <div>Not found</div>
      </main>
    );
  }

  return (
    <main data-gap="3" data-maxw="md" data-mb="8" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <Link
        className="c-link"
        params={{ facilityId: locationFrames.location.facilityId }}
        to="/facility/$facilityId"
      >
        {"< Go to facility"}
      </Link>

      <div
        data-cross="center"
        data-gap="3"
        data-maxw="100%"
        data-md-wrap="wrap"
        data-stack="x"
        data-wrap="nowrap"
      >
        <div className="c-badge" data-variant="outline">
          {locationFrames.location.status}
        </div>
        <button
          className="c-button"
          data-variant="with-icon"
          onClick={() => bg.Clipboard.copy({ text: locationFrames.location.id })}
          type="button"
        >
          <Copy height={20} width={20} />
        </button>
        <h1 data-fs="lg" data-mr="auto" data-transform="truncate">
          {locationFrames.location.name}
        </h1>

        {locationFrames.frames.length > 0 && (
          <a
            href={`/api/digest/facilities/${locationFrames.location.facilityId}/locations/${locationFrames.location.id}/video`}
            rel="noopener"
            target="_blank"
          >
            <button className="c-button" data-variant="with-icon" type="button">
              <VideoCamera height={20} width={20} />
            </button>
          </a>
        )}

        <div data-gap="3" data-stack="x" data-wrap="nowrap">
          {locationFrames.location.status === "disarmed" && (
            <Sections.LocationArm {...locationFrames.location} />
          )}

          {locationFrames.location.status === "armed" && (
            <Sections.LocationDisarm {...locationFrames.location} />
          )}

          <button className="c-button" data-variant="with-icon" onClick={config.toggle} type="button">
            {config.off && <NavArrowDown height={20} width={20} />}
            {config.on && <NavArrowUp height={20} width={20} />}
          </button>
        </div>
      </div>

      {config.on && (
        <div data-cross="end" data-gap="8" data-stack="x">
          <Sections.LocationChangeFrameCaptureIntervalMinutes {...locationFrames.location} />
          <Sections.LocationChangeFrameRetentionDurationDays {...locationFrames.location} />
          <Sections.LocationDelete {...locationFrames.location} />
        </div>
      )}

      {locationMotionAlarms.length !== 0 && (
        <div
          data-bc="neutral-700"
          data-bs="solid"
          data-bw="hairline"
          data-gap="3"
          data-my="5"
          data-p="2"
          data-stack="y"
        >
          <div data-cross="center" data-main="between" data-stack="x">
            <h2 data-fw="bold">Motion alarms</h2>
            <button className="c-button" data-variant="with-icon" onClick={motionAlarms.toggle} type="button">
              {motionAlarms.off && <NavArrowDown height={20} width={20} />}
              {motionAlarms.on && <NavArrowUp height={20} width={20} />}
            </button>
          </div>

          {motionAlarms.on && (
            <ul data-gap="5" data-stack="y">
              {locationMotionAlarms.map((motionAlarm) => (
                <li
                  data-bct="neutral-700"
                  data-bst="solid"
                  data-bwt="hairline"
                  data-gap="3"
                  data-pt="2"
                  data-stack="y"
                  key={motionAlarm.id}
                >
                  <div data-cross="center" data-gap="5" data-pr="5" data-stack="x">
                    <div className="c-badge" data-variant="secondary">
                      {motionAlarm.status}
                    </div>
                    <div data-fs="sm">
                      {/* biome-ignore lint/style/noRestrictedGlobals: reason */}
                      {new Date(motionAlarm.raisedAt).toLocaleString()}
                    </div>

                    <div data-fs="sm" data-ml="auto">
                      {motionAlarm.similarity}/100% | {motionAlarm.motionAlarmSimilarityThreshold}%
                    </div>

                    {["raised", "escalated"].includes(motionAlarm.status) && (
                      <div data-gap="3" data-stack="x">
                        <Sections.MotionAlarmResolve {...motionAlarm} />
                        <Sections.MotionAlarmDismiss {...motionAlarm} />
                      </div>
                    )}
                  </div>

                  <div data-gap="3" data-stack="x">
                    <Components.Frame frame={motionAlarm.triggerFirst} />
                    <Components.Frame frame={motionAlarm.triggerSecond} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {locationFrames.frames.length === 0 && (
        <div data-color="neutral-500" data-mt="5">
          No frames
        </div>
      )}

      <ul data-cross="start" data-gap="5" data-md-main="center" data-mt="5" data-stack="x">
        {locationFrames.frames.map((frame) => (
          <li data-gap="3" data-stack="y" key={frame.key}>
            <div data-fs="sm" suppressHydrationWarning>
              {/* biome-ignore lint/style/noRestrictedGlobals: reason */}
              {new Date(frame.capturedAt).toLocaleString()}
            </div>
            <Components.Frame frame={frame.key} />
          </li>
        ))}
      </ul>
    </main>
  );
}
