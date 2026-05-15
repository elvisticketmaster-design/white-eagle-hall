import List "mo:core/List";
import EventTypes "../types/events";
import EventLib "./events";

module {
  /// Returns a list of pre-loaded White Eagle Hall events.
  /// date values are Unix epoch nanoseconds for each event date (Int).
  public func seedEvents() : List.List<EventTypes.Event> {
    let result = List.empty<EventTypes.Event>();

    // Helper: price tier with name/price(cents)/quantity
    func tier(name : Text, priceCents : Nat, qty : Nat) : EventTypes.PriceTier {
      { name; price = priceCents; quantity = qty; sold = 0 };
    };

    // 1. Cass McCombs + Band w/ Garcia Peoples -- Sat May 9 2026, Doors 7PM/Show 8PM, 18+
    result.add(EventLib.new(
      1, "Cass McCombs + Band w/ Garcia Peoples", "Cass McCombs",
      ["Garcia Peoples"],
      1746835200_000_000_000, // 2026-05-09 19:00 UTC approx
      "7:00 PM", "8:00 PM", "Alternative", #eighteenPlus,
      [tier("General Admission", 2500, 200), tier("VIP", 3000, 50)],
      null, false,
    ));

    // 2. Shayfer James w/ Katacombs -- Sat May 16 2026
    result.add(EventLib.new(
      2, "Shayfer James w/ Katacombs", "Shayfer James",
      ["Katacombs"],
      1747440000_000_000_000,
      "7:00 PM", "8:00 PM", "Americana", #eighteenPlus,
      [tier("General Admission", 2300, 200), tier("VIP", 2800, 50)],
      null, false,
    ));

    // 3. The Feelies 50th: Performing "The Good Earth" -- Fri May 22 2026
    result.add(EventLib.new(
      3, "The Feelies 50th: Performing \"The Good Earth\"", "The Feelies",
      [],
      1747958400_000_000_000,
      "7:00 PM", "8:00 PM", "Alternative", #eighteenPlus,
      [tier("General Admission", 3500, 200), tier("VIP", 4000, 50)],
      null, false,
    ));

    // 4. The Feelies 50th: Performing "Crazy Rhythms" -- Sat May 23 2026
    result.add(EventLib.new(
      4, "The Feelies 50th: Performing \"Crazy Rhythms\"", "The Feelies",
      [],
      1748044800_000_000_000,
      "7:00 PM", "8:00 PM", "Alternative", #eighteenPlus,
      [tier("General Admission", 3500, 200), tier("VIP", 4000, 50)],
      null, false,
    ));

    // 5. LaMP (Jersey City Jazz Festival) -- Wed May 27 2026
    result.add(EventLib.new(
      5, "LaMP (Jersey City Jazz Festival)", "LaMP",
      [],
      1748390400_000_000_000,
      "7:00 PM", "8:00 PM", "Jazz", #eighteenPlus,
      [tier("General Admission", 3500, 200), tier("VIP", 4000, 50)],
      null, false,
    ));

    // 6. Camera Obscura w/ Louis Abbott -- Thu May 28 2026
    result.add(EventLib.new(
      6, "Camera Obscura w/ Louis Abbott", "Camera Obscura",
      ["Louis Abbott"],
      1748476800_000_000_000,
      "7:00 PM", "8:00 PM", "Alternative", #eighteenPlus,
      [tier("General Admission", 3250, 200), tier("VIP", 4000, 50)],
      null, false,
    ));

    // 7. Rebirth Brass Band -- Fri May 29 2026
    result.add(EventLib.new(
      7, "Rebirth Brass Band", "Rebirth Brass Band",
      [],
      1748563200_000_000_000,
      "7:00 PM", "8:00 PM", "R&B", #eighteenPlus,
      [tier("General Admission", 2500, 200), tier("VIP", 3000, 50)],
      null, false,
    ));

    // 8. Robyn Hitchcock Full Band -- Sat Jun 13 2026
    result.add(EventLib.new(
      8, "Robyn Hitchcock Full Band", "Robyn Hitchcock",
      [],
      1749859200_000_000_000,
      "7:00 PM", "8:00 PM", "Alternative", #eighteenPlus,
      [tier("General Admission", 3000, 200), tier("VIP", 5000, 50)],
      null, false,
    ));

    // 9. Tea Time Live W/ Chy & Winter -- Thu Jun 18 2026, All Ages (no lower age restriction listed)
    result.add(EventLib.new(
      9, "Tea Time Live W/ Chy & Winter", "Chy & Winter",
      [],
      1750262400_000_000_000,
      "7:00 PM", "8:00 PM", "Podcast", #eighteenPlus,
      [tier("General Admission", 5000, 200), tier("VIP", 15000, 50)],
      null, false,
    ));

    // 10. Hot In Herre -- Fri Jun 19 2026, 21+, Doors 8:30PM/Show 9PM
    result.add(EventLib.new(
      10, "Hot In Herre", "Hot In Herre",
      [],
      1750348800_000_000_000,
      "8:30 PM", "9:00 PM", "DJ/Dance", #twentyOnePlus,
      [tier("General Admission", 1500, 300), tier("VIP", 2000, 50)],
      null, false,
    ));

    // 11. Rock and Roll Playhouse: Music of Phish -- Sun Jun 21 2026, All Ages, Doors 11AM/Show 12PM
    result.add(EventLib.new(
      11, "Rock and Roll Playhouse: Music of Phish", "Rock and Roll Playhouse",
      [],
      1750521600_000_000_000,
      "11:00 AM", "12:00 PM", "Children/Family", #allAges,
      [tier("General Admission", 1500, 300), tier("VIP", 1700, 50)],
      null, false,
    ));

    // 12. Bingo Loco -- Sat Jun 27 2026, 5PM show, 18+
    result.add(EventLib.new(
      12, "Bingo Loco (5PM Show)", "Bingo Loco",
      [],
      1751040000_000_000_000, // 2026-06-27 17:00 UTC approx
      "5:00 PM", "5:00 PM", "Other", #eighteenPlus,
      [tier("General Admission", 2000, 300)],
      null, false,
    ));

    // 13. Bingo Loco -- Sat Jun 27 2026, 9PM show, 18+
    result.add(EventLib.new(
      13, "Bingo Loco (9PM Show)", "Bingo Loco",
      [],
      1751054400_000_000_000, // 2026-06-27 21:00 UTC approx
      "9:00 PM", "9:00 PM", "Other", #eighteenPlus,
      [tier("General Admission", 2000, 300)],
      null, false,
    ));

    // 14. Emo Night Karaoke -- Fri Aug 14 2026, 21+, Show 7PM
    result.add(EventLib.new(
      14, "Emo Night Karaoke", "Emo Night Karaoke",
      [],
      1755309600_000_000_000,
      "7:00 PM", "7:00 PM", "Emo", #twentyOnePlus,
      [tier("General Admission", 1500, 300)],
      null, false,
    ));

    // 15. PRODUCE Wrestling -- Sun Sep 13 2026, All Ages, Doors 1PM/Show 2PM
    result.add(EventLib.new(
      15, "PRODUCE Wrestling", "PRODUCE Wrestling",
      [],
      1757840400_000_000_000,
      "1:00 PM", "2:00 PM", "Sports", #allAges,
      [tier("General Admission", 4500, 300)],
      null, false,
    ));

    result;
  };
};
