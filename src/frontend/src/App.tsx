import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AdminLayout } from "./AdminLayout";
import { Layout } from "./Layout";
import { AboutPage } from "./pages/AboutPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { ContactPage } from "./pages/ContactPage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { FaqPage } from "./pages/FaqPage";
import { HomePage } from "./pages/HomePage";
import { RefundPage } from "./pages/RefundPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminEventFormPage } from "./pages/admin/AdminEventFormPage";
import { AdminEventsPage } from "./pages/admin/AdminEventsPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminRefundsPage } from "./pages/admin/AdminRefundsPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const rootRoute = createRootRoute({ component: () => <Outlet /> });

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/",
  component: HomePage,
});

const eventDetailRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/events/$id",
  component: EventDetailPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/checkout",
  component: CheckoutPage,
});

const confirmationRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/confirmation",
  component: ConfirmationPage,
});

const refundRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/refund",
  component: RefundPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/about",
  component: AboutPage,
});

const faqRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/faq",
  component: FaqPage,
});

const contactRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/contact",
  component: ContactPage,
});

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminLayout,
});

const adminIndexRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/",
  component: AdminDashboardPage,
});

const adminEventsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/events",
  component: AdminEventsPage,
});

const adminEventNewRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/events/new",
  component: () => <AdminEventFormPage mode="new" />,
});

const adminEventEditRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/events/$eventId/edit",
  component: AdminEventFormPage,
});

const adminOrdersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/orders",
  component: AdminOrdersPage,
});

const adminRefundsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/refunds",
  component: AdminRefundsPage,
});

const routeTree = rootRoute.addChildren([
  layoutRoute.addChildren([
    indexRoute,
    eventDetailRoute,
    checkoutRoute,
    confirmationRoute,
    refundRoute,
    aboutRoute,
    faqRoute,
    contactRoute,
  ]),
  adminLayoutRoute.addChildren([
    adminIndexRoute,
    adminEventNewRoute,
    adminEventsRoute,
    adminEventEditRoute,
    adminOrdersRoute,
    adminRefundsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
}
