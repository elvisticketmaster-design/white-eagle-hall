import CommonTypes "../types/common";
import OrderTypes "../types/orders";

module {
  public type Order = OrderTypes.Order;
  public type PaymentMethod = OrderTypes.PaymentMethod;
  public type PaymentStatus = OrderTypes.PaymentStatus;

  public func new(
    id : CommonTypes.OrderId,
    eventId : CommonTypes.EventId,
    buyerName : Text,
    buyerEmail : Text,
    buyerPhone : Text,
    quantity : Nat,
    tierId : Nat,
    totalAmount : Nat,
    paymentMethod : PaymentMethod,
    ticketCode : Text,
    createdAt : CommonTypes.Timestamp,
  ) : Order {
    {
      id;
      eventId;
      buyerName;
      buyerEmail;
      buyerPhone;
      quantity;
      tierId;
      totalAmount;
      paymentMethod;
      paymentStatus = #pending;
      stripePaymentIntentId = null;
      cryptoTxHash = null;
      ticketCode;
      createdAt;
    };
  };

  public func updatePaymentStatus(
    self : Order,
    status : PaymentStatus,
    stripePaymentIntentId : ?Text,
    cryptoTxHash : ?Text,
  ) : Order {
    { self with paymentStatus = status; stripePaymentIntentId; cryptoTxHash };
  };

  public func generateTicketCode(orderId : Nat, createdAt : Int) : Text {
    "WEH-" # orderId.toText() # "-" # createdAt.toText();
  };
};
