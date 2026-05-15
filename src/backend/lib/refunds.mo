import CommonTypes "../types/common";
import RefundTypes "../types/refunds";

module {
  public type RefundRequest = RefundTypes.RefundRequest;
  public type RefundStatus = RefundTypes.RefundStatus;

  public func new(
    id : CommonTypes.RefundId,
    orderId : CommonTypes.OrderId,
    reason : Text,
    buyerEmail : Text,
    createdAt : CommonTypes.Timestamp,
  ) : RefundRequest {
    {
      id;
      orderId;
      reason;
      buyerEmail;
      status = #pending;
      adminComment = null;
      createdAt;
      updatedAt = createdAt;
    };
  };

  public func updateStatus(
    self : RefundRequest,
    status : RefundStatus,
    adminComment : ?Text,
    updatedAt : CommonTypes.Timestamp,
  ) : RefundRequest {
    { self with status; adminComment; updatedAt };
  };
};
