import { CSS, JS, META } from "@bgord/ui";
import {
  createRootRouteWithContext,
  createRoute,
  lazyRouteComponent,
  Router,
  redirect,
} from "@tanstack/react-router";
import { Avatar, Facility, I18N, Session } from "./api";
import { NotFound } from "./not-found";
import { Shell } from "./shell";

type RouterContext = { request: Request | null; nonce: string };

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [...META, { title: "panopticon" }],
    links: [...CSS("/public/main.min.css"), ...CSS("/public/custom.css")],
    scripts: [JS("/public/entry-client.js")],
  }),
  component: Shell,
  staleTime: Number.POSITIVE_INFINITY,
  loader: async ({ context }) => {
    const session = await Session.get(context.request);
    const i18n = await I18N.get(context.request);
    const avatarEtag = await Avatar.getEtag(context.request);

    // @ts-expect-error
    if (!(session && i18n)) throw redirect({ to: "/public/login.html" });

    return { session, i18n, avatarEtag };
  },
  notFoundComponent: NotFound,
});

/** @public */
export const homeRoute = createRoute({
  path: "/",
  getParentRoute: () => rootRoute,
  // fallow-ignore-file circular-dependencies
  component: lazyRouteComponent(() => import("./pages/home"), "Home"),
  loader: async ({ context }) => ({ facilities: await Facility.getList(context.request) }),
});

export const facilityRoute = createRoute({
  path: "/facility/$facilityId",
  getParentRoute: () => rootRoute,
  component: lazyRouteComponent(() => import("./pages/facility"), "Facility"),
  loader: async ({ context, params }) => ({
    facilityLocations: await Facility.getLocationList(context.request, params),
  }),
});

export const locationRoute = createRoute({
  path: "/facility/$facilityId/location/$locationId",
  getParentRoute: () => rootRoute,
  component: lazyRouteComponent(() => import("./pages/location"), "Location"),
  loader: async ({ context, params }) => ({
    locationFrames: await Facility.getLocationFrameList(context.request, params),
    locationMotionAlarms: await Facility.getLocationMotionAlarmList(context.request, params),
  }),
});

/** @public */
export const profileRoute = createRoute({
  path: "/profile",
  getParentRoute: () => rootRoute,
  component: lazyRouteComponent(() => import("./pages/profile"), "Profile"),
});

const routeTree = rootRoute.addChildren([homeRoute, profileRoute, facilityRoute, locationRoute]);

export function createRouter(context: RouterContext) {
  return new Router({
    routeTree,
    context,
    defaultPreload: "intent",
    defaultViewTransition: true,
    ssr: { nonce: context.nonce },
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
