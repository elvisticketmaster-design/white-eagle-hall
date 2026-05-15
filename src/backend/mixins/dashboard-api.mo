import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import Runtime "mo:core/Runtime";
import CommonTypes "../types/common";
import EventTypes "../types/events";
import OrderTypes "../types/orders";
import DashboardLib "../lib/dashboard";

mixin (
  accessControlState : AccessControl.AccessControlState,
  events : Map.Map<CommonTypes.EventId, EventTypes.Event>,
  orders : Map.Map<CommonTypes.OrderId, OrderTypes.Order>,
) {
  public query ({ caller }) func getSalesDashboard() : async DashboardLib.SalesDashboard {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    DashboardLib.buildDashboard(events, orders);
  };
};
