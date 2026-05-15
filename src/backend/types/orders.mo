import CommonTypes "common";

module {
  public type PaymentMethod = {
    #stripe;
    #ethCrypto;
    #btcCrypto;
  };

  public type PaymentStatus = {
    #pending;
    #confirmed;
    #failed;
    #refunded;
  };

  public type Order = {
    id : CommonTypes.OrderId;
    eventId : CommonTypes.EventId;
    buyerName : Text;
    buyerEmail : Text;
    buyerPhone : Text;
    quantity : Nat;
    tierId : Nat; // index into priceTiers
    totalAmount : Nat; // in cents
    paymentMethod : PaymentMethod;
    paymentStatus : PaymentStatus;
    stripePaymentIntentId : ?Text;
    cryptoTxHash : ?Text;
    ticketCode : Text;
    createdAt : CommonTypes.Timestamp;
  };
};
