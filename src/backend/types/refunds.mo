import CommonTypes "common";

module {
  public type RefundStatus = {
    #pending;
    #approved;
    #denied;
  };

  public type RefundRequest = {
    id : CommonTypes.RefundId;
    orderId : CommonTypes.OrderId;
    reason : Text;
    buyerEmail : Text;
    status : RefundStatus;
    adminComment : ?Text;
    createdAt : CommonTypes.Timestamp;
    updatedAt : CommonTypes.Timestamp;
  };
};
