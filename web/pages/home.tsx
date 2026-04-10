import * as bg from "@bgord/ui";
import { Link, useRouter } from "@tanstack/react-router";
import { Form } from "../../app/services/facility-create.form";
import { homeRoute } from "../router";

export function Home() {
  const { facilities } = homeRoute.useLoaderData();
  const router = useRouter();
  const facilityCreate = bg.useToggle({ name: "facility-create", defaultValue: true });

  const facilityName = bg.useTextField(Form.facilityName.field);

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/facilities/create", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ facilityName: facilityName.value }),
      }),
    onSuccess: (_, context) => {
      router.invalidate({ filter: (r) => r.id === homeRoute.id, sync: true });
      bg.Fields.clearAll([facilityName]);
      context.form?.reset();
    },
  });

  return (
    <main data-gap="8" data-maxw="md" data-md-m="2" data-md-pb="16" data-mx="auto" data-stack="y">
      <div data-cross="center" data-main="between" data-stack="x">
        <h1 data-fs="lg">Facilities</h1>
        <button className="c-button" data-variant="bare" onClick={facilityCreate.toggle} type="button">
          New
        </button>
      </div>

      {facilityCreate.on && (
        <form data-gap="2" data-stack="y" onSubmit={mutation.handleSubmit}>
          <div data-cross="center" data-gap="3" data-stack="x">
            <label className="c-label" data-m="0">
              Facility name
            </label>
            <input
              className="c-input"
              placeholder="Home"
              {...bg.Form.input(Form.facilityName.pattern)}
              {...facilityName.input.props}
            />

            <button
              className="c-button"
              data-ml="2"
              data-variant="primary"
              disabled={mutation.isLoading}
              type="submit"
            >
              Create
            </button>
            {facilityName.changed && (
              <button
                className="c-button"
                data-variant="bare"
                onClick={bg.exec([facilityName.clear, mutation.reset])}
                type="button"
              >
                Clear
              </button>
            )}
          </div>

          {mutation.isError && (
            <output data-color="danger-400" data-fs="sm">
              Could not create a facility
            </output>
          )}
        </form>
      )}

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
