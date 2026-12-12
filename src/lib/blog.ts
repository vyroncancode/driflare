export type Post = {
  slug: string;
  title: string;
  date: string;
  readMinutes: number;
  excerpt: string;
  tool?: string;
  sections: { heading: string; body: string[] }[];
};

export const posts: Post[] = [
  {
    slug: "how-to-compress-a-pdf",
    title: "How to compress a PDF, and what is actually possible",
    date: "2026-01-14",
    readMinutes: 5,
    excerpt:
      "Why some PDFs shrink by 80% and others barely move, and how to tell the difference before you start.",
    tool: "compress-pdf",
    sections: [
      {
        heading: "What makes a PDF large",
        body: [
          "A PDF is a container. Its size comes from what is inside it: images, embedded fonts, and the structure that describes how everything is placed on the page. When a document is mostly text, it is usually a few hundred kilobytes, no matter what you do.",
          "The heavy parts are almost always images. A scanned contract, a photo report or a presentation exported with high-resolution pictures will carry tens of megabytes even when there is very little text.",
        ],
      },
      {
        heading: "Lossless versus lossy compression",
        body: [
          "Lossless compression reorganises the file without changing any pixel or letter. Object streams and compressed cross-reference tables remove duplicate structures. The result is smaller but identical, which is what you want for contracts, invoices and anything official.",
          "Lossy compression re-encodes the images inside the document at a lower quality. This is where the big savings are, but it is also where quality visibly drops. If the recipient needs to read small print, do not go below 80% quality.",
        ],
      },
      {
        heading: "How to tell what you are dealing with",
        body: [
          "Open the PDF inspector, look at the page count and the file size, and compare the two. A 40-page document at 60 MB is almost certainly carrying large images. A 2-page document at 8 MB is probably one full-page scan.",
          "Then decide. For structure-only savings, use the lossless compressor and accept that the gain may be modest. For image-heavy files, resize the images first, then rebuild the PDF. Resizing a 4000-pixel scan down to 1600 pixels usually removes more weight than any PDF setting.",
        ],
      },
      {
        heading: "A practical order of operations",
        body: [
          "Resize or compress the images, rebuild the PDF, then run the lossless compressor last. Doing it in this order means each step works on the smallest possible input.",
          "Always check the result at 100% zoom on the smallest text in the document. If you can read it without squinting, the file is ready to send.",
        ],
      },
    ],
  },
  {
    slug: "percentage-calculations-explained",
    title: "Percentage calculations, explained without shortcuts",
    date: "2026-01-08",
    readMinutes: 4,
    excerpt:
      "Four questions cover almost every percentage problem you will meet, and knowing which one you are asking is the whole job.",
    tool: "percentage-calculator",
    sections: [
      {
        heading: "The four questions",
        body: [
          "Almost every percentage problem is one of these: what is X percent of a number, what percent is one number of another, how much did a value change, and what happens when you add or remove a percentage.",
          "The calculations are simple. What people get wrong is picking the wrong one, especially the difference between a percentage change and a percentage of a total.",
        ],
      },
      {
        heading: "Why the direction matters",
        body: [
          "A price that rises from 100 to 125 has gone up by 25%. If it falls back to 100, it has dropped by 20%, not 25%. Percentage change is measured against the starting value, so the same 25 units look different going up and coming down.",
          "This is why a discount followed by a mark-up does not return you to the start. 100 reduced by 20% is 80; 80 increased by 20% is 96.",
        ],
      },
      {
        heading: "Percentages of percentages",
        body: [
          "If a commission is 10% and it increases by 20%, it becomes 12%, not 30%. The increase applies to the existing percentage. This trips up plenty of commission and tax calculations.",
          "When in doubt, convert everything to absolute numbers, do the arithmetic, then convert back. It is slower on paper and much harder to get wrong.",
        ],
      },
      {
        heading: "Checking your answer",
        body: [
          "A useful sanity check: percentages of a whole should add up to 100. If your budget categories come to 112%, something has been counted twice.",
          "The percentage calculator shows the working for each of the four question types, so you can see which operation was applied rather than trusting a number.",
        ],
      },
    ],
  },
  {
    slug: "qr-codes-beyond-menus",
    title: "Seven practical uses for a QR code that are not a restaurant menu",
    date: "2025-12-19",
    readMinutes: 4,
    excerpt:
      "Where a QR code genuinely saves someone a step, and where it just adds friction.",
    tool: "qr-generator",
    sections: [
      {
        heading: "When a QR code earns its place",
        body: [
          "A QR code is useful when the alternative is typing something long and error-prone: a Wi-Fi password with mixed case, a serial number, a bank reference, a long file path on a projector.",
          "The Wi-Fi mode is the clearest example. Printing a small card with your home network details means guests can join without you reading out 24 random characters.",
        ],
      },
      {
        heading: "Uses that work in practice",
        body: [
          "On packaging, link to the specific setup guide for that model rather than the homepage. On a handout, link to the referenced document. On equipment, link to the service manual. On a printed invoice, link to the payment page.",
          "For events, encode a short link that you can repoint later. If the destination changes after printing, a link you control saves you from reprinting.",
        ],
      },
      {
        heading: "What makes a code unreliable",
        body: [
          "Small codes fail. At 300 dots per inch, keep the printed size at least 2 centimetres across, and more if people will scan from a distance. Low contrast is the second most common failure: white on grey is unreadable for many cameras.",
          "Error correction level M is a sensible default for print. Level H survives more damage and is worth using if the code will be on a sticker, a window or anything that gets handled.",
        ],
      },
      {
        heading: "Test before you print",
        body: [
          "Scan the final artwork, not the preview. Print one copy, scan it from the distance a person would actually stand at, then run the batch.",
          "Driflare's generator produces PNG for print and SVG for scaling, and everything is rendered in your browser, so nothing about your network or link leaves your device.",
        ],
      },
    ],
  },
  {
    slug: "a-budget-you-will-keep",
    title: "A simple monthly budget you will actually keep",
    date: "2025-12-05",
    readMinutes: 5,
    excerpt:
      "Most budgets fail because they need daily attention. This one needs about five minutes a week.",
    tool: "driflare-pocket",
    sections: [
      {
        heading: "Start with categories that match reality",
        body: [
          "Pick five to eight categories that reflect how you actually spend, not how a finance app thinks you should. Groceries, eating out, transport, bills, health and fun cover most households.",
          "If a category regularly needs splitting, that is a sign it should be two categories. If a category gets one entry a month, fold it into Other.",
        ],
      },
      {
        heading: "Set limits where the number surprises you",
        body: [
          "You do not need a limit on every category. Look at last month, find the two or three categories where the total was higher than you expected, and set a limit only for those.",
          "A limit is a decision you made in advance. When the bar is at 80% mid-month, you already know what to do without opening a spreadsheet.",
        ],
      },
      {
        heading: "The five-minute weekly review",
        body: [
          "Once a week, open Pocket, add anything you forgot, and look at the category bars. That is the whole routine. Tracking every coffee in real time is the fastest way to abandon the system.",
          "Receipts from a few days back are fine. Approximate amounts are fine. Consistency matters more than precision here.",
        ],
      },
      {
        heading: "Why no bank connection",
        body: [
          "Driflare Pocket never asks for bank details or an account. You type the amounts yourself, which means there is nothing to connect, nothing to revoke and no statement leaving your bank.",
          "Everything is stored against an anonymous session. If you want to start over, clear the entries and the tool is empty again.",
        ],
      },
    ],
  },
  {
    slug: "time-zones-without-mistakes",
    title: "Scheduling across time zones without getting it wrong",
    date: "2025-11-21",
    readMinutes: 4,
    excerpt:
      "Daylight saving, half-hour offsets and the two habits that prevent most scheduling mistakes.",
    tool: "time-zone",
    sections: [
      {
        heading: "Write the zone, not just the time",
        body: [
          "9 o'clock means nothing without a zone. Write the time and the city, or better, the UTC offset. A calendar invitation with a zone attached is unambiguous; a message saying \"9\" is not.",
          "When you are the one organising, put every participant's local time in the invite. It takes ten seconds and removes the most common reply: \"wait, what time for me?\"",
        ],
      },
      {
        heading: "Daylight saving is the real problem",
        body: [
          "Not every country changes its clocks on the same day, and some do not change at all. An offset that is correct in March can be wrong in April.",
          "Use a comparison that applies each city's own rules rather than a fixed offset. Driflare's time zone tool reads each city's rules from your device, so the changeover dates are handled for you.",
        ],
      },
      {
        heading: "Half-hour and quarter-hour offsets",
        body: [
          "India is 5 hours 30 minutes ahead of UTC, Nepal is 5 hours 45 minutes, and parts of Australia are 9 hours 30 minutes ahead. If your mental model assumes whole hours, these will bite you.",
          "For a recurring call, agree on the same clock time all year and accept that some weeks it lands awkwardly for one participant. Trying to be fair every week produces a schedule nobody remembers.",
        ],
      },
      {
        heading: "A checklist for the invitation",
        body: [
          "One clock time, one named zone. Every participant's local time. The date in both zones if the meeting crosses midnight. And a link to a comparison the group can check itself.",
          "Those four lines prevent almost every scheduling mistake that is not caused by a calendar bug.",
        ],
      },
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}
