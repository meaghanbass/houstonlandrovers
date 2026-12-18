import type { EventCardProps } from "@/components/EventCard/EventCard";

export type Event = Omit<EventCardProps, "calendarSlug" | "title" | "date"> & {
  calendarSlug: string;
  title: string;
  date: string;
  /** Drafts stay off the public site. Missing means published. */
  published?: boolean;
};

export const events: Event[] = [
  {
    calendarSlug: "coffee-rovers-july-25",
    title: "☕️ Coffee & Rovers",
    date: "July 25th 2026",
    time: "10:00 AM",
    location: "Tenfold Coffee Company - Heights",
    address: "101 Aurora St, Houston, TX 77008",
    mapLink: "https://maps.app.goo.gl/2YQDQFQDGLtbxi5f9",
    description:
      "Join us for a morning of coffee and camaraderie at a local coffee shop. We'll have a chance to chat, share stories, and get to know each other. This is a great opportunity to meet other Land Rover owners and enthusiasts in the Houston area.",
  },
  {
    calendarSlug: "coffee-rovers-september-26",
    title: "☕️ Coffee & Rovers",
    date: "September 26th 2026",
    time: "10:00 AM",
    location: "Tiny's Milk & Cookies - West U",
    address: "3636 Rice Boulevard, Houston, TX 77005",
    mapLink: "https://maps.app.goo.gl/C7mvTgSBchcRUyEUA",
    description:
      "Join us for a morning of coffee and camaraderie at a local coffee shop. We'll have a chance to chat, share stories, and get to know each other. This is a great opportunity to meet other Land Rover owners and enthusiasts in the Houston area.",
  },
  {
    calendarSlug: "coffee-rovers-october-24",
    title: "☕️ Coffee & Rovers",
    date: "October 24th 2026",
    time: "10:00 AM",
    location: "Campesino Coffee",
    address: "2602 Waugh Dr, Houston, TX 77006",
    mapLink: "https://maps.app.goo.gl/RjVxo1WnExitSwDz6",
    description:
      "Join us for a morning of coffee and camaraderie at a local coffee shop. We'll have a chance to chat, share stories, and get to know each other. This is a great opportunity to meet other Land Rover owners and enthusiasts in the Houston area.",
  },
  {
    calendarSlug: "coffee-rovers-january-23",
    title: "☕️ Coffee & Rovers",
    date: "January 23rd 2027",
    time: "10:00 AM",
    location: "Sunday Press - Garden Oaks (tentative)",
    address: "3315 Ella Blvd, Houston, TX 77018",
    mapLink:
      "https://www.google.com/maps/search/?api=1&query=Sunday+Press+3315+Ella+Blvd+Houston+TX+77018",
    description:
      "Tentative Coffee & Rovers meetup on the north side. Sunday Press has a private lot, which should make it easy to park a few Rovers together. We'll confirm the shop closer to the date.",
  },
  {
    calendarSlug: "coffee-rovers-february-27",
    title: "☕️ Coffee & Rovers",
    date: "February 27th 2027",
    time: "10:00 AM",
    location: "Koffeteria - EaDo (tentative)",
    address: "1110 Hutchins St Suite 102, Houston, TX 77003",
    mapLink:
      "https://www.google.com/maps/search/?api=1&query=Koffeteria+1110+Hutchins+St+Houston+TX+77003",
    description:
      "Tentative Coffee & Rovers meetup in EaDo. Koffeteria opens at 8:00 AM on Saturdays and has outdoor picnic tables for a group. We'll confirm the shop closer to the date.",
  },
  {
    calendarSlug: "coffee-rovers-march-27",
    title: "☕️ Coffee & Rovers",
    date: "March 27th 2027",
    time: "10:00 AM",
    location: "Retrospect Coffee Bar - Midtown (tentative)",
    address: "3709 La Branch St, Houston, TX 77004",
    mapLink:
      "https://www.google.com/maps/search/?api=1&query=Retrospect+Coffee+Bar+3709+La+Branch+St+Houston+TX+77004",
    description:
      "Tentative Coffee & Rovers meetup in Midtown. Retrospect has a free lot out front, so there should be room to line up a few trucks. We'll confirm the shop closer to the date.",
  },
];
