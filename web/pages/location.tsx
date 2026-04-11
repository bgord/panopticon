import { Link } from "@tanstack/react-router";
import { locationRoute } from "../router";
import * as Sections from "../sections";

export function Location() {
  const { locationFrames } = locationRoute.useLoaderData();

  if (!locationFrames) {
    return (
      <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
        <div>Not found</div>
      </main>
    );
  }

  return (
    <main data-gap="3" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <Link
        className="c-link"
        params={{ facilityId: locationFrames.location.facilityId }}
        to="/facility/$facilityId"
      >
        {"< Go to facility"}
      </Link>
      <div data-cross="center" data-gap="3" data-stack="x">
        <div className="c-badge" data-variant="outline">
          {locationFrames.location.status}
        </div>
        <h1 data-fs="lg" data-mr="auto">
          {locationFrames.location.name}
        </h1>

        {locationFrames.location.status === "disarmed" && (
          <Sections.LocationArm {...locationFrames.location} />
        )}

        {locationFrames.location.status === "armed" && (
          <Sections.LocationDisarm {...locationFrames.location} />
        )}

        <Sections.LocationDelete {...locationFrames.location} />
      </div>

      <div data-gap="8" data-stack="x">
        <Sections.LocationChangeFrameCaptureIntervalMinutes {...locationFrames.location} />
        <Sections.LocationChangeFrameRetentionDurationDays {...locationFrames.location} />
      </div>

      {locationFrames.frames.length === 0 && (
        <div data-color="neutral-500" data-mt="5">
          No frames
        </div>
      )}

      <ul data-mt="5" data-stack="y">
        {locationFrames.frames.map((location) => (
          <li data-gap="3" data-stack="y" key={location.key}>
            <div data-fs="sm">{location.capturedAt}</div>
            <div>{location.key}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
