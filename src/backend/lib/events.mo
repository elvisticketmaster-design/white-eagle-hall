import Array "mo:core/Array";
import CommonTypes "../types/common";
import EventTypes "../types/events";

module {
  public type Event = EventTypes.Event;
  public type PriceTier = EventTypes.PriceTier;
  public type AgeRestriction = EventTypes.AgeRestriction;

  public func new(
    id : CommonTypes.EventId,
    title : Text,
    artist : Text,
    supportingActs : [Text],
    date : CommonTypes.Timestamp,
    doorsTime : Text,
    showTime : Text,
    genre : Text,
    ageRestriction : AgeRestriction,
    priceTiers : [PriceTier],
    imageUrl : ?Text,
    isJustAnnounced : Bool,
  ) : Event {
    {
      id;
      title;
      artist;
      supportingActs;
      date;
      doorsTime;
      showTime;
      genre;
      ageRestriction;
      priceTiers;
      imageUrl;
      isJustAnnounced;
      isActive = true;
    };
  };

  public func update(
    self : Event,
    title : Text,
    artist : Text,
    supportingActs : [Text],
    date : CommonTypes.Timestamp,
    doorsTime : Text,
    showTime : Text,
    genre : Text,
    ageRestriction : AgeRestriction,
    priceTiers : [PriceTier],
    imageUrl : ?Text,
  ) : Event {
    { self with title; artist; supportingActs; date; doorsTime; showTime; genre; ageRestriction; priceTiers; imageUrl };
  };

  public func setJustAnnounced(self : Event, value : Bool) : Event {
    { self with isJustAnnounced = value };
  };

  public func setActive(self : Event, value : Bool) : Event {
    { self with isActive = value };
  };

  public func incrementSold(self : Event, tierId : Nat, qty : Nat) : Event {
    let newTiers = self.priceTiers.mapEntries(func(tier, idx) {
      if (idx == tierId) { { tier with sold = tier.sold + qty } } else { tier };
    });
    { self with priceTiers = newTiers };
  };

  public func availableSeats(self : Event, tierId : Nat) : Nat {
    if (tierId >= self.priceTiers.size()) { return 0 };
    let tier = self.priceTiers[tierId];
    if (tier.sold >= tier.quantity) { 0 } else { tier.quantity - tier.sold };
  };
};
