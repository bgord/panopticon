import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { homeRoute } from "../router";
import * as Sections from "../sections";

export function Home() {
  const { facilities } = homeRoute.useLoaderData();
  const facilityCreate = bg.useToggle({ name: "facility-create" });

  return (
    <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <div data-cross="center" data-main="between" data-stack="x">
        <h1 data-fs="lg">Facilities</h1>
        <button className="c-button" data-variant="bare" onClick={facilityCreate.toggle} type="button">
          New
        </button>
      </div>

      {facilityCreate.on && <Sections.FacilityCreate />}

      {facilities.length === 0 && <div data-color="neutral-500">No facilities created yet</div>}

      <ul data-gap="5" data-stack="x">
        {facilities.map((facility) => (
          <li data-bg="neutral-800" data-p="12" data-stack="y" key={facility.id}>
            <Link className="c-link" params={{ facilityId: facility.id }} to="/facility/$facilityId">
              {facility.name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
