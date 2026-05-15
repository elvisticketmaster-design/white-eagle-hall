import Iter "mo:core/Iter";
import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import Runtime "mo:core/Runtime";
import CommonTypes "../types/common";
import EventTypes "../types/events";
import EventLib "../lib/events";

mixin (
  accessControlState : AccessControl.AccessControlState,
  events : Map.Map<CommonTypes.EventId, EventTypes.Event>,
  state : { var nextEventId : Nat },
) {
  // ── Public API ──────────────────────────────────────────────────────────

  public query func getEvents() : async [EventTypes.Event] {
    events.values().toArray<EventTypes.Event>();
  };

  public query func getEvent(id : CommonTypes.EventId) : async ?EventTypes.Event {
    events.get(id);
  };

  // ── Admin API ────────────────────────────────────────────────────────────

  public shared ({ caller }) func createEvent(
    title : Text,
    artist : Text,
    supportingActs : [Text],
    date : CommonTypes.Timestamp,
    doorsTime : Text,
    showTime : Text,
    genre : Text,
    ageRestriction : EventTypes.AgeRestriction,
    priceTiers : [EventTypes.PriceTier],
    imageUrl : ?Text,
    isJustAnnounced : Bool,
  ) : async CommonTypes.EventId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    let id = state.nextEventId;
    let event = EventLib.new(id, title, artist, supportingActs, date, doorsTime, showTime, genre, ageRestriction, priceTiers, imageUrl, isJustAnnounced);
    events.add(id, event);
    state.nextEventId := id + 1;
    id;
  };

  public shared ({ caller }) func updateEvent(
    id : CommonTypes.EventId,
    title : Text,
    artist : Text,
    supportingActs : [Text],
    date : CommonTypes.Timestamp,
    doorsTime : Text,
    showTime : Text,
    genre : Text,
    ageRestriction : EventTypes.AgeRestriction,
    priceTiers : [EventTypes.PriceTier],
    imageUrl : ?Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    let existing = switch (events.get(id)) {
      case (?e) { e };
      case null { Runtime.trap("Event not found") };
    };
    let updated = existing.update(title, artist, supportingActs, date, doorsTime, showTime, genre, ageRestriction, priceTiers, imageUrl);
    events.add(id, updated);
  };

  public shared ({ caller }) func deleteEvent(id : CommonTypes.EventId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    events.remove(id);
  };

  public shared ({ caller }) func toggleJustAnnounced(id : CommonTypes.EventId, value : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: admin only");
    };
    let existing = switch (events.get(id)) {
      case (?e) { e };
      case null { Runtime.trap("Event not found") };
    };
    events.add(id, existing.setJustAnnounced(value));
  };
};
