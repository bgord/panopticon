// fallow-ignore-file circular-dependencies
import * as bg from "@bgord/ui";
import { createRootRouteWithContext, createRoute, Router, redirect } from "@tanstack/react-router";
import { Avatar, Facility, I18N, Session } from "./api";
import { NotFound } from "./not-found";
import { Facility as FacilityPage } from "./pages/facility";
import { Home as HomePage } from "./pages/home";
import { Location as LocationPage } from "./pages/location";
import { Profile as ProfilePage } from "./pages/profile";
import { Shell } from "./shell";

type RouterContext = { request: Request | null; nonce: string; assetVersion: string };

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  head: ({ match }: { match: { context: RouterContext } }) => ({
    meta: [...bg.META, { title: "panopticon" }],
    links: [
      ...bg.CSS(bg.AssetVersion.url("/public/main.min.css", match.context.assetVersion)),
      ...bg.CSS(bg.AssetVersion.url("/public/custom.css", match.context.assetVersion)),
    ],
    scripts: [bg.JS(bg.AssetVersion.url("/public/entry-client.js", match.context.assetVersion))],
  }),
  component: Shell,
  staleTime: Number.POSITIVE_INFINITY,
  loader: async ({ context }) => {
    const [session, i18n, avatarEtag] = await Promise.all([
      Session.get(context.request),
      I18N.get(context.request),
      Avatar.getEtag(context.request),
    ]);

    // @ts-expect-error Static page outside the router
    if (!(session && i18n)) throw redirect({ to: "/public/login.html" });

    return { session, i18n, avatarEtag };
  },
  notFoundComponent: NotFound,
});

export const homeRoute = createRoute({
  path: "/",
  getParentRoute: () => rootRoute,
  component: HomePage,
  loader: async ({ context }) => ({ facilities: await Facility.getList(context.request) }),
});

export const facilityRoute = createRoute({
  path: "/facility/$facilityId",
  getParentRoute: () => rootRoute,
  component: FacilityPage,
  loader: async ({ context, params }) => ({
    facilityLocations: await Facility.getLocationList(context.request, params),
  }),
});

export const locationRoute = createRoute({
  path: "/facility/$facilityId/location/$locationId",
  getParentRoute: () => rootRoute,
  component: LocationPage,
  loader: async ({ context, params }) => {
    const [locationFrames, locationMotionAlarms] = await Promise.all([
      Facility.getLocationFrameList(context.request, params),
      Facility.getLocationMotionAlarmList(context.request, params),
    ]);

    return { locationFrames, locationMotionAlarms };
  },
});

const profileRoute = createRoute({
  path: "/profile",
  getParentRoute: () => rootRoute,
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([homeRoute, profileRoute, facilityRoute, locationRoute]);

export function createRouter(context: RouterContext) {
  return new Router({
    routeTree,
    context,
    defaultPreload: "intent",
    defaultViewTransition: true,
    ssr: { nonce: context.nonce },
    dehydrate: () => ({ assetVersion: context.assetVersion }),
    hydrate: (dehydrated) => {
      context.assetVersion = dehydrated.assetVersion;
    },
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
