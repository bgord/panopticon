import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { facilityRoute } from "../router";
import * as Sections from "../sections";

export function Facility() {
  const { facilityLocations } = facilityRoute.useLoaderData();
  const locationRegister = bg.useToggle({ name: "location-register" });

  if (!facilityLocations) {
    return (
      <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
        <div>Not found</div>
      </main>
    );
  }

  return (
    <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <div data-gap="5" data-stack="x">
        <h1 data-fs="lg">{facilityLocations.facility.name}</h1>
        <button
          className="c-button"
          data-ml="auto"
          data-variant="bare"
          onClick={locationRegister.toggle}
          type="button"
        >
          Add location
        </button>
        <Sections.FacilityDelete {...facilityLocations.facility} />
      </div>

      {locationRegister.on && <Sections.LocationRegister {...facilityLocations.facility} />}

      {facilityLocations.locations.length === 0 && <div data-color="neutral-500">No locations</div>}

      <ul data-gap="5" data-stack="y">
        {facilityLocations.locations.map((location) => (
          <li data-cross="center" data-gap="3" data-stack="x" key={location.id}>
            <Link
              className="c-link"
              params={{ facilityId: location.facilityId, locationId: location.id }}
              to="/facility/$facilityId/location/$locationId"
            >
              {location.name}
            </Link>

            <div className="c-badge" data-ml="auto" data-variant="primary">
              {location.status}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
