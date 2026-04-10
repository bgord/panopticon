import { Link } from "@tanstack/react-router";
import { locationRoute } from "../router";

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
    <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <div data-main="between" data-stack="x">
        <h1 data-fs="lg">{locationFrames.location.name}</h1>

        <Link
          className="c-link"
          params={{ facilityId: locationFrames.location.facilityId }}
          to="/facility/$facilityId"
        >
          Back
        </Link>
      </div>

      {locationFrames.frames.length === 0 && <div data-color="neutral-500">No frames</div>}

      <ul data-stack="y">
        {locationFrames.frames.map((location) => (
          <li data-cross="center" data-gap="3" data-stack="x" key={location.key}>
            frame
            <div data-ml="auto" data-variant="primary">
              {location.capturedAt}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
