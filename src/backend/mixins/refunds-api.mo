import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Runtime "mo:core/Runtime";
import CommonTypes "../types/common";
import OrderTypes "../types/orders";
import RefundTypes "../types/refunds";
import RefundLib "../lib/refunds";

mixin (
  accessControlState : AccessControl.AccessControlState,
  orders : Map.Map<CommonTypes.OrderId, OrderTypes.Order>,
  refunds : Map.Map<CommonTypes.RefundId, RefundTypes.RefundRequest>,
  state : { var nextRefundId : Nat },
) {
  // ── Public API ──────────────────────────────────────────────────────────

  public shared func submitRefundRequest(
    orderId : CommonTypes.OrderId,
    reason : Text,
    buyerEmail : Text,
  ) : async CommonTypes.RefundId {
    // Validate order exists
    switch (orders.get(orderId)) {
      case null { Runtime.trap("Order not found") };
      case (?_) {};
    };
    let now = Time.now();
    let id = state.nextRefundId;
    let refund = RefundLib.new(id, orderId, reason, buyerEmail, now);
    refunds.add(id, refund);
    state.nextRefundId := id + 1;
    id;
  };

  public query func getRefundRequestStatus(id : CommonTypes.RefundId) : async ?RefundTypes.RefundRequest {
    refunds.get(id);
  };

  // ── Admin API ────────────────────────────────────────────────────────────

  public query ({ caller }) func getAllRefundRequests() : async [RefundTypes.RefundRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    refunds.values().toArray<RefundTypes.RefundRequest>();
  };

  public shared ({ caller }) func updateRefundRequestStatus(
    id : CommonTypes.RefundId,
    status : RefundTypes.RefundStatus,
    adminComment : ?Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    let existing = switch (refunds.get(id)) {
      case (?r) { r };
      case null { Runtime.trap("Refund request not found") };
    };
    let updated = existing.updateStatus(status, adminComment, Time.now());
    refunds.add(id, updated);
  };
};
