import CommonTypes "common";

module {
  public type AgeRestriction = {
    #allAges;
    #eighteenPlus;
    #twentyOnePlus;
  };

  public type PriceTier = {
    name : Text;
    price : Nat; // in cents
    quantity : Nat;
    sold : Nat;
  };

  public type Event = {
    id : CommonTypes.EventId;
    title : Text;
    artist : Text;
    supportingActs : [Text];
    date : CommonTypes.Timestamp;
    doorsTime : Text;
    showTime : Text;
    genre : Text;
    ageRestriction : AgeRestriction;
    priceTiers : [PriceTier];
    imageUrl : ?Text;
    isJustAnnounced : Bool;
    isActive : Bool;
  };
};
