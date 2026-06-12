// fallow-ignore-file unused-export
import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { Copy } from "iconoir-react";
import { facilityRoute } from "../router";
import { FacilityDelete } from "../sections/facility-delete";
import { LocationRegister } from "../sections/location-register";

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
    <main data-gap="3" data-maxw="md" data-mb="8" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <Link className="c-link" to="/">
        {"< Go home"}
      </Link>

      <div data-cross="center" data-gap="3" data-maxw="100%" data-stack="x" data-wrap="nowrap">
        <button
          className="c-button"
          data-variant="with-icon"
          onClick={() => bg.Clipboard.copy({ text: facilityLocations.facility.id })}
          type="button"
        >
          <Copy height={20} width={20} />
        </button>
        <h1 data-fs="lg" data-transform="truncate">
          {facilityLocations.facility.name}
        </h1>
        <button
          className="c-button"
          data-ml="auto"
          data-variant="bare"
          onClick={locationRegister.toggle}
          type="button"
        >
          New
        </button>
        <FacilityDelete {...facilityLocations.facility} />
      </div>

      {locationRegister.on && <LocationRegister {...facilityLocations.facility} />}

      {facilityLocations.locations.length === 0 && <div data-color="neutral-500">No locations</div>}

      <ul data-gap="5" data-stack="x">
        {facilityLocations.locations.map((location) => (
          <li
            data-bg="neutral-800"
            data-cross="center"
            data-gap="8"
            data-main="center"
            data-stack="y"
            key={location.id}
            {...bg.Rhythm(12).times(15).style.square}
          >
            <Link
              className="c-link"
              data-maxw="100%"
              data-px="2"
              data-transform="truncate"
              params={{ facilityId: location.facilityId, locationId: location.id }}
              to="/facility/$facilityId/location/$locationId"
            >
              {location.name}
            </Link>

            <div className="c-badge" data-variant="primary">
              {location.status}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
