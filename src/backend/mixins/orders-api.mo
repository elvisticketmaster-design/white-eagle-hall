import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Runtime "mo:core/Runtime";
import CommonTypes "../types/common";
import EventTypes "../types/events";
import OrderTypes "../types/orders";
import OrderLib "../lib/orders";
import EventLib "../lib/events";

mixin (
  accessControlState : AccessControl.AccessControlState,
  events : Map.Map<CommonTypes.EventId, EventTypes.Event>,
  orders : Map.Map<CommonTypes.OrderId, OrderTypes.Order>,
  ordersByTicketCode : Map.Map<Text, CommonTypes.OrderId>,
  state : { var nextOrderId : Nat },
) {
  // ── Public API ──────────────────────────────────────────────────────────

  public shared func createOrder(
    eventId : CommonTypes.EventId,
    buyerName : Text,
    buyerEmail : Text,
    buyerPhone : Text,
    quantity : Nat,
    tierId : Nat,
    paymentMethod : OrderTypes.PaymentMethod,
  ) : async CommonTypes.OrderId {
    let event = switch (events.get(eventId)) {
      case (?e) { e };
      case null { Runtime.trap("Event not found") };
    };
    let available = event.availableSeats(tierId);
    if (available < quantity) {
      Runtime.trap("Not enough seats available");
    };
    let tier = event.priceTiers[tierId];
    let totalAmount = tier.price * quantity;
    let now = Time.now();
    let id = state.nextOrderId;
    let ticketCode = OrderLib.generateTicketCode(id, now);
    let order = OrderLib.new(id, eventId, buyerName, buyerEmail, buyerPhone, quantity, tierId, totalAmount, paymentMethod, ticketCode, now);
    orders.add(id, order);
    ordersByTicketCode.add(ticketCode, id);
    // Update sold count on the event
    let updatedEvent = event.incrementSold(tierId, quantity);
    events.add(eventId, updatedEvent);
    state.nextOrderId := id + 1;
    id;
  };

  public query func getOrder(id : CommonTypes.OrderId) : async ?OrderTypes.Order {
    orders.get(id);
  };

  public query func getOrderByTicketCode(code : Text) : async ?OrderTypes.Order {
    switch (ordersByTicketCode.get(code)) {
      case (?orderId) { orders.get(orderId) };
      case null { null };
    };
  };

  // ── Admin API ────────────────────────────────────────────────────────────

  public query ({ caller }) func getOrdersForEvent(eventId : CommonTypes.EventId) : async [OrderTypes.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    orders.values().filter(func(o : OrderTypes.Order) : Bool { o.eventId == eventId }).toArray<OrderTypes.Order>(
      
    );
  };

  public query ({ caller }) func getAllOrders() : async [OrderTypes.Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    orders.values().toArray<OrderTypes.Order>();
  };

  public shared ({ caller }) func confirmCryptoPayment(
    orderId : CommonTypes.OrderId,
    txHash : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    let order = switch (orders.get(orderId)) {
      case (?o) { o };
      case null { Runtime.trap("Order not found") };
    };
    let updated = order.updatePaymentStatus(#confirmed, null, ?txHash);
    orders.add(orderId, updated);
  };

  public shared ({ caller }) func updateStripePaymentStatus(
    orderId : CommonTypes.OrderId,
    paymentIntentId : Text,
    status : OrderTypes.PaymentStatus,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    let order = switch (orders.get(orderId)) {
      case (?o) { o };
      case null { Runtime.trap("Order not found") };
    };
    let updated = order.updatePaymentStatus(status, ?paymentIntentId, null);
    orders.add(orderId, updated);
  };
};
