import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Stripe "mo:caffeineai-stripe/stripe";
import CommonTypes "types/common";
import EventTypes "types/events";
import OrderTypes "types/orders";
import RefundTypes "types/refunds";
import SeedLib "lib/seed";
import EventsApi "mixins/events-api";
import OrdersApi "mixins/orders-api";
import RefundsApi "mixins/refunds-api";
import DashboardApi "mixins/dashboard-api";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Runtime "mo:core/Runtime";

actor {
  // ── Authorization ────────────────────────────────────────────────────────
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── Shared mutable counters ──────────────────────────────────────────────
  let counters = {
    var nextEventId : Nat = 1;
    var nextOrderId : Nat = 1;
    var nextRefundId : Nat = 1;
  };

  // ── Core state ───────────────────────────────────────────────────────────
  let events = Map.empty<CommonTypes.EventId, EventTypes.Event>();
  let orders = Map.empty<CommonTypes.OrderId, OrderTypes.Order>();
  let ordersByTicketCode = Map.empty<Text, CommonTypes.OrderId>();
  let refunds = Map.empty<CommonTypes.RefundId, RefundTypes.RefundRequest>();

  // ── Stripe config ────────────────────────────────────────────────────────
  let stripeConfig = { var config : ?Stripe.StripeConfiguration = null };

  // ── Seed pre-loaded events ───────────────────────────────────────────────
  do {
    let seedList = SeedLib.seedEvents();
    seedList.forEach(func(event : EventTypes.Event) {
      events.add(event.id, event);
      counters.nextEventId := event.id + 1;
    });
  };

  // ── Mixins ───────────────────────────────────────────────────────────────
  include EventsApi(accessControlState, events, counters);
  include OrdersApi(accessControlState, events, orders, ordersByTicketCode, counters);
  include RefundsApi(accessControlState, orders, refunds, counters);
  include DashboardApi(accessControlState, events, orders);
  // ── Stripe functions (must be in actor directly) ─────────────────────────
  public query func isStripeConfigured() : async Bool {
    stripeConfig.config != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig.config := ?config;
  };

  public shared ({ caller }) func createCheckoutSession(
    items : [Stripe.ShoppingItem],
    successUrl : Text,
    cancelUrl : Text,
  ) : async Text {
    let cfg = switch (stripeConfig.config) {
      case (null) { Runtime.trap("Stripe is not configured") };
      case (?c) { c };
    };
    await Stripe.createCheckoutSession(cfg, caller, items, successUrl, cancelUrl, transform);
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    let cfg = switch (stripeConfig.config) {
      case (null) { Runtime.trap("Stripe is not configured") };
      case (?c) { c };
    };
    await Stripe.getSessionStatus(cfg, sessionId, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
