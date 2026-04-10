import { homeRoute } from "../router";

export function Home() {
  const { facilities } = homeRoute.useLoaderData();

  return (
    <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <h1 data-fs="lg">Facilities</h1>

      {facilities.length === 0 && <div data-color="neutral-500">No facilities created yet</div>}

      <ul data-gap="5" data-stack="x">
        {facilities.map((facility) => (
          <li data-bg="neutral-800" data-p="12" data-stack="y" key={facility.id}>
            {facility.name}
          </li>
        ))}
      </ul>
    </main>
  );
}
