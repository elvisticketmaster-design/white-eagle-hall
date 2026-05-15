import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqSection {
  title: string;
  items: FaqItem[];
}

const FAQ_SECTIONS: FaqSection[] = [
  {
    title: "Parking & Transit",
    items: [
      {
        question: "Is there parking near White Eagle Hall?",
        answer:
          "Street parking is available on Newark Avenue and surrounding blocks. Several paid garages are within walking distance on Newark Ave and at the Newport Centre Mall. We strongly recommend arriving early on weekend nights, as street parking fills quickly.",
      },
      {
        question: "How do I get here by public transit?",
        answer:
          "White Eagle Hall is a 2-minute walk from the Journal Square PATH station. We strongly encourage guests to take public transportation, especially on weekends. NJ Transit buses also stop along Newark Avenue.",
      },
    ],
  },
  {
    title: "Bag Policy",
    items: [
      {
        question: "What is the bag policy?",
        answer:
          "Small bags and purses are welcome. We do not permit large backpacks or oversized bags. All bags are subject to inspection at the door. Clear bags are appreciated but not required.",
      },
      {
        question: "Can I bring a camera?",
        answer:
          "Point-and-shoot cameras without detachable lenses are generally permitted. Professional cameras with detachable lenses and video cameras require prior approval from the venue. Camera policies may vary by artist — check the event page for specifics.",
      },
    ],
  },
  {
    title: "Accessibility",
    items: [
      {
        question: "Is White Eagle Hall ADA accessible?",
        answer:
          "Yes. White Eagle Hall is a fully ADA accessible venue. Wheelchair accessible entrances, restrooms, and viewing areas are available. Please contact info@whiteeaglehall.com in advance if you have specific accessibility needs so we can best accommodate you.",
      },
      {
        question: "Are there accessible restrooms?",
        answer:
          "Yes, accessible restrooms are available on the main floor. Please ask a staff member if you need assistance locating them.",
      },
    ],
  },
  {
    title: "Re-entry & Venue Policies",
    items: [
      {
        question: "Is re-entry allowed?",
        answer:
          "No. Once you exit the venue, re-entry is not permitted. Please make sure you have everything you need before leaving. This policy applies to all shows.",
      },
      {
        question: "Is there a coat check?",
        answer:
          "Coat check is available at select shows for a nominal fee. Availability depends on the event — check with the venue on the day of the show.",
      },
      {
        question: "What is the smoking policy?",
        answer:
          "White Eagle Hall is a non-smoking venue. Smoking, including e-cigarettes and vaping, is not permitted anywhere inside the building.",
      },
    ],
  },
  {
    title: "Age Restrictions & ID",
    items: [
      {
        question: "What are the age restrictions?",
        answer:
          "Age restrictions vary by event. Shows may be 18+, 21+, or all ages. The age restriction is clearly listed on each event page. Valid government-issued photo ID is required for 18+ and 21+ events.",
      },
      {
        question: "What forms of ID are accepted?",
        answer:
          "We accept valid government-issued photo IDs: driver's license, state ID, passport, or military ID. Expired IDs will not be accepted under any circumstances.",
      },
    ],
  },
  {
    title: "Tickets & Cancellations",
    items: [
      {
        question: "What is the ticket refund/cancellation policy?",
        answer:
          "All ticket sales are final. Refunds are only issued if an event is cancelled or significantly changed by the venue. If an event is rescheduled, your ticket remains valid for the new date. Refund requests can be submitted through our refund request system.",
      },
      {
        question: "What happens if my event is cancelled?",
        answer:
          "In the rare event of a cancellation, all ticket holders will be notified via email. Refunds will be processed automatically to the original payment method within 5–10 business days.",
      },
      {
        question: "Can I transfer or resell my tickets?",
        answer:
          "Tickets are non-transferable and may not be resold. Tickets found to have been resold above face value may be voided without refund.",
      },
    ],
  },
];

function AccordionItem({
  item,
  isOpen,
  onToggle,
  ocid,
}: { item: FaqItem; isOpen: boolean; onToggle: () => void; ocid: string }) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        data-ocid={ocid}
        className="flex w-full items-start justify-between gap-4 py-5 text-left hover:text-primary transition-smooth"
        aria-expanded={isOpen}
      >
        <span className="font-body text-sm font-semibold text-foreground leading-snug">
          {item.question}
        </span>
        <ChevronDown
          className={`mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="pb-5 pr-8">
          <p className="font-body text-sm text-muted-foreground leading-relaxed">
            {item.answer}
          </p>
        </div>
      )}
    </div>
  );
}

export function FaqPage() {
  const [openKey, setOpenKey] = useState<string | null>(null);

  function toggle(key: string) {
    setOpenKey((k) => (k === key ? null : key));
  }

  return (
    <div data-ocid="faq.page" className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">
            White Eagle Hall
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-black text-foreground leading-none mb-4">
            FAQ
          </h1>
          <p className="font-body text-muted-foreground">
            Frequently asked questions about visiting White Eagle Hall.
          </p>
        </div>
      </div>

      {/* FAQ Sections */}
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex flex-col gap-10">
          {FAQ_SECTIONS.map((section, si) => (
            <section key={section.title} data-ocid={`faq.section.${si + 1}`}>
              <h2 className="font-display text-lg font-bold text-primary uppercase tracking-widest mb-1">
                {section.title}
              </h2>
              <div className="w-8 h-0.5 bg-primary mb-4" />
              <div className="border border-border bg-card">
                {section.items.map((item, ii) => {
                  const key = `${si}-${ii}`;
                  return (
                    <AccordionItem
                      key={key}
                      item={item}
                      isOpen={openKey === key}
                      onToggle={() => toggle(key)}
                      ocid={`faq.item.${si + 1}.${ii + 1}`}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Footer Note */}
        <div className="mt-14 border border-border bg-card p-6 text-center">
          <p className="font-body text-sm text-muted-foreground">
            Still have questions?{" "}
            <a
              href="/contact"
              className="text-primary underline hover:text-primary/80 transition-smooth"
            >
              Contact us
            </a>{" "}
            and we'll be happy to help.
          </p>
        </div>
      </div>
    </div>
  );
}
