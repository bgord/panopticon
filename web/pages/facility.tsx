import { facilityRoute } from "../router";

export function Facility() {
  const params = facilityRoute.useParams();
  const { locations } = facilityRoute.useLoaderData();

  return (
    <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <h1 data-fs="lg">Facility {params.facilityId}</h1>

      <ul>
        {locations.map((location) => (
          <li key={location.id}>{location.name}</li>
        ))}
      </ul>
    </main>
  );
}
