import Map "mo:core/Map";
import Iter "mo:core/Iter";
import CommonTypes "../types/common";
import EventTypes "../types/events";
import OrderTypes "../types/orders";

module {
  public type EventRevenue = {
    eventId : CommonTypes.EventId;
    eventTitle : Text;
    totalOrders : Nat;
    totalRevenue : Nat; // in cents
    confirmedRevenue : Nat; // in cents
  };

  public type SalesDashboard = {
    events : [EventRevenue];
    totalRevenue : Nat;
    totalOrders : Nat;
  };

  public func buildDashboard(
    events : Map.Map<CommonTypes.EventId, EventTypes.Event>,
    orders : Map.Map<CommonTypes.OrderId, OrderTypes.Order>,
  ) : SalesDashboard {
    let allOrders = orders.values().toArray();

    let eventRevenues = events.values().map(func(event) {
      let eventOrders = allOrders.filter(func(o : OrderTypes.Order) : Bool { o.eventId == event.id });
      let totalOrders = eventOrders.size();
      let totalRevenue = eventOrders.foldLeft(0, func(acc, o) = acc + o.totalAmount);
      let confirmedOrders = eventOrders.filter(func(o : OrderTypes.Order) : Bool {
        switch (o.paymentStatus) {
          case (#confirmed) true;
          case (_) false;
        }
      });
      let confirmedRevenue = confirmedOrders.foldLeft(0, func(acc, o) = acc + o.totalAmount);
      {
        eventId = event.id;
        eventTitle = event.title;
        totalOrders;
        totalRevenue;
        confirmedRevenue;
      };
    }).toArray();

    let totalRevenue = eventRevenues.foldLeft(0, func(acc, er) = acc + er.totalRevenue);
    let totalOrders = eventRevenues.foldLeft(0, func(acc, er) = acc + er.totalOrders);
    {
      events = eventRevenues;
      totalRevenue;
      totalOrders;
    };
  };
};
