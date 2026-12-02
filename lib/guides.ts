import type { Faq } from './seo/site'

/**
 * Moving guides (/guides). Each guide follows one template: one customer question as the H1, a direct answer at the top,
 * practical sections, firsthand notes from our own moves, 2-4 contextual links, sources, a quote CTA and dated trust info.
 *
 * Text fields accept inline links written as [link text](/path) - keep internal links to pages that answer a related question.
 */

export type GuideBlock =
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  /** Tickable-looking list of things to do */
  | { type: 'checklist'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][]; caption?: string }
  /** 'crew': firsthand notes from Stonegate moves; 'tip': practical aside; 'note': caveat */
  | { type: 'callout'; tone: 'crew' | 'tip' | 'note'; title: string; text: string }
  | { type: 'image'; src: string; alt: string; caption?: string; credit?: GuideCredit; portrait?: boolean }
  /** Pull quote: one line from the article, set large between paragraphs */
  | { type: 'quote'; text: string }
  /** One of the Stonegate characters (transparent PNG), set small and centred between paragraphs; width/height are the file's pixels */
  | { type: 'mascot'; src: string; alt: string; width: number; height: number }

export interface GuideCredit {
  /** e.g. 'Robert Ashworth / Wikimedia Commons' */
  author: string
  license: string
  href: string
}

export interface Guide {
  slug: string
  /** H1: one clear customer question or topic */
  title: string
  /** <title>, used as is (no brand suffix) so the search phrase fits in about 60 characters */
  metaTitle: string
  description: string
  /** Short label for cards and breadcrumbs */
  short: string
  /** The direct answer, shown right under the H1 */
  answer: string
  hero: { src: string; alt: string; pos?: string; credit?: GuideCredit }
  /** ISO dates. `updated` changes only with a substantive edit; `reviewed` when the facts were last checked */
  published: string
  updated: string
  reviewed: string
  /** Not listed, not in the sitemap and noindex until the missing facts are filled in */
  draft?: boolean
  body: GuideBlock[]
  faqs?: Faq[]
  sources?: { label: string; href: string }[]
  /**
   * Search phrases this guide is written to rank and be cited for, main target first.
   * They are worked into the title, description, headings, FAQs and text, and listed in the Article markup.
   * Commercial "movers in <city>" phrases belong to the service and city pages, not here.
   */
  keywords: string[]
  /** 3-5 one-line facts under the opening answer: the summary answer engines and skimmers lift */
  takeaways: string[]
  /** The 2-4 pages this guide supports */
  related: { href: string; label: string; text: string }[]
}

const WEST_END_CREDIT: GuideCredit = {
  author: 'Robert Ashworth / Wikimedia Commons',
  license: 'CC BY 2.0',
  href: 'https://commons.wikimedia.org/wiki/File:Dense_west_end_apartments_from_Burrard_Street_Bridge_(7735482928).jpg',
}

const BENTALL_CREDIT: GuideCredit = {
  author: 'Bull-Doser / Wikimedia Commons',
  license: 'Public domain',
  href: 'https://commons.wikimedia.org/wiki/File:3_Bentall_Centre_(Vancouver_2010).jpg',
}

const SOURCE = {
  strataRegulation: { label: 'BC Laws: Strata Property Regulation, s. 6.9 (user fees for common property)', href: 'https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/43_2000' },
  vancouverStreetPermit: { label: 'City of Vancouver: Reserve parking spaces and meters with temporary street occupancy permits', href: 'https://vancouver.ca/streets-transportation/reserve-metered-spaces.aspx' },
  cnvStreetUse: { label: 'City of North Vancouver: Street use permits', href: 'https://www.cnv.org/Streets-Transportation/Street-Use-Permits' },
}

/**
 * Our own move log, from the job calendar in /admin: one entry per completed move where the home size
 * and the crew that went are both on record. Only the city is kept, never the address.
 * Add hours once they are recorded per job (billed time, not crew pay hours, which include travel).
 */
export interface MoveLogEntry {
  /** YYYY-MM-DD */
  date: string
  from: string
  /** Left out when the drop-off city is not on record */
  to?: string
  /** 0 for a studio */
  bedrooms: number
  /** Recorded as "4+ bedrooms" rather than an exact count */
  bedroomsPlus?: boolean
  crew: 2 | 3 | 4
  /** e.g. '2nd floor, elevator' */
  access?: string[]
  billedHours?: number
}

export const MOVE_LOG: MoveLogEntry[] = [
  { date: '2026-09-27', from: 'Abbotsford', bedrooms: 1, crew: 2 },
  { date: '2026-09-27', from: 'Burnaby', bedrooms: 2, crew: 3 },
  { date: '2026-09-30', from: 'Burnaby', bedrooms: 2, crew: 2 },
  { date: '2026-10-20', from: 'Richmond', bedrooms: 3, crew: 2 },
  { date: '2026-10-26', from: 'Burnaby', to: 'Burnaby', bedrooms: 2, crew: 2, access: ['2nd floor, elevator', '4th floor, elevator'] },
  { date: '2026-10-30', from: 'Burnaby', bedrooms: 2, crew: 2 },
  { date: '2026-10-30', from: 'Coquitlam', bedrooms: 2, crew: 2 },
  { date: '2026-11-02', from: 'Surrey', bedrooms: 3, crew: 4 },
  { date: '2026-11-12', from: 'Maple Ridge', bedrooms: 4, bedroomsPlus: true, crew: 4 },
  { date: '2026-11-14', from: 'Surrey', bedrooms: 3, crew: 3 },
  { date: '2026-11-17', from: 'Maple Ridge', to: 'Maple Ridge', bedrooms: 1, crew: 2, access: ['ground floor', 'ground floor'] },
  { date: '2026-11-19', from: 'Vancouver', bedrooms: 2, crew: 2 },
  { date: '2026-11-19', from: 'North Vancouver', to: 'North Vancouver', bedrooms: 1, crew: 2, access: ['ground floor', 'ground floor'] },
  { date: '2026-11-20', from: 'Surrey', to: 'Langley', bedrooms: 3, crew: 3, access: ['house, ground floor', 'house, ground floor'] },
  { date: '2026-11-20', from: 'Vancouver', bedrooms: 1, crew: 2 },
]

const homeSize = (b: number, plus = false) => (b === 0 ? 'Studio' : plus ? `${b}+ bedroom` : `${b}-bedroom`)
const monthYear = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })

/** The move log as a guide table */
function moveLogTable(): GuideBlock {
  return {
    type: 'table',
    head: ['When', 'Move', 'Home', 'Crew'],
    rows: MOVE_LOG.map(m => [
      monthYear(m.date),
      m.to ? `${m.from} to ${m.to}` : `From ${m.from}`,
      homeSize(m.bedrooms, m.bedroomsPlus) + (m.access ? ` (${m.access.join(' to ')})` : ''),
      `${m.crew} movers`,
    ]),
    caption: `Moves in our job calendar from September to November 2026 where the city, the home size and the crew are all on record (${MOVE_LOG.length} moves). Cities only, never addresses.`,
  }
}

export const GUIDES: Guide[] = [
  {
    slug: 'vancouver-condo-moving-checklist',
    title: 'Vancouver Condo Moving Checklist: Elevator Booking, Strata Rules and Truck Parking',
    metaTitle: 'Vancouver Condo Moving Checklist: Elevator, Strata & Parking',
    description: 'Vancouver condo moving checklist: booking the freight elevator, strata move-in and move-out fees in BC, loading bays and moving truck parking permits.',
    keywords: [
      "condo moving checklist Vancouver",
      "moving into a condo checklist",
      "condo move-in rules Vancouver",
      "strata move-in fee BC",
      "strata move-out fee BC",
      "how to book an elevator for moving",
      "freight elevator booking for a move",
      "moving truck parking permit Vancouver",
      "temporary street occupancy permit Vancouver",
      "certificate of insurance for movers condo",
      "apartment moving checklist Vancouver",
    ],
    takeaways: [
      "Book the elevator (on service mode, with wall pads) and the loading bay at both buildings before you book the movers.",
      "In BC, a strata move-in or move-out fee must be reasonable and set out in a bylaw or ratified rule (Strata Property Regulation, s. 6.9).",
      "No loading bay? Reserve street space with a City of Vancouver temporary street occupancy permit, at least 7 to 10 business days ahead.",
      "Ask the building whether your movers must provide a certificate of insurance.",
      "Measure your largest furniture against the elevator cab and doors before moving day.",
    ],
    short: 'Condo moving checklist',
    answer: 'Book the elevator and the loading bay with your strata or property manager in writing, for both buildings, before you book a moving time. Ask about move hours, deposits, any move-in fee and whether your movers need to send a certificate of insurance. If there is no loading bay, reserve street space for the truck: the City of Vancouver needs 7 to 10 business days to issue the permit. Then measure your largest pieces against the elevator and doors.',
    hero: { src: '/guides/vancouver-west-end-condo-towers.jpg', alt: 'Apartment and condo towers in Vancouver\'s West End seen from the Burrard Street Bridge', pos: 'center 40%', credit: WEST_END_CREDIT },
    published: '2026-11-08',
    updated: '2026-11-08',
    reviewed: '2026-11-08',
    body: [
      { type: 'h2', id: 'weeks-before', text: 'Condo moving checklist: book the elevator 2 to 3 weeks before' },
      { type: 'p', text: 'In a condo, the building sets your schedule, not the movers. Most Vancouver towers give you a fixed elevator window, and many give the loading bay to one move at a time. Get both confirmed first, then book the crew to match.' },
      { type: 'quote', text: 'In a condo, the building sets your schedule, not the movers.' },
      { type: 'checklist', items: [
        'Email your strata manager or building manager (or your landlord, if you rent) and ask for the move-in/move-out form and the building\'s moving rules.',
        'Reserve the elevator for a specific date and time window, and ask that it be put on independent (service) mode with wall pads installed.',
        'Reserve the loading bay or the closest short-term parking for the truck, and ask for the clearance height if the bay is underground.',
        'Do the same at the building you are moving into. Two buildings means two bookings, and the windows have to line up.',
        'Ask whether there is a move-in fee, a refundable damage deposit, or both, and how each is paid.',
        'Ask whether the building needs a certificate of insurance from your movers. If it does, send us the building\'s details when you book.',
        'Find out which door, hallway and elevator the crew must use, and where the fob or key comes from on the day.',
      ] },
      { type: 'h2', id: 'questions', text: 'Questions to ask your strata before you move in or out' },
      { type: 'table', head: ['Question', 'Why it matters on moving day'], rows: [
        ['What are the allowed move hours?', 'Many buildings allow moves only on certain days or hours. The crew\'s arrival time has to fit inside the window, with time to load.'],
        ['How long is the elevator booking?', 'If the booking ends before the last load, the move stops. A short booking can be the reason to choose 3 movers instead of 2.'],
        ['Is there a loading bay, and what is its clearance?', 'Underground bays can be too low for a moving truck. Then the truck parks on the street and the carry gets longer.'],
        ['Is there a move-in fee or a deposit?', 'Fees have to be set out in the strata\'s bylaws or ratified rules (see below). Deposits are usually returned after the common areas are checked.'],
        ['Does the building want a certificate of insurance?', 'Some buildings will not let a crew in without one on file. Sort it out before moving day, not at the front desk.'],
        ['Which areas need protecting?', 'Elevator pads, lobby floor runners and corner guards are often required. Knowing in advance avoids deposit deductions.'],
      ] },
      { type: 'h2', id: 'fees', text: 'Strata move-in and move-out fees in BC: what the rules say' },
      { type: 'p', text: 'In British Columbia, a strata corporation can charge user fees for common property such as the elevator, but under section 6.9 of the Strata Property Regulation only if the fee is reasonable and it is set out in a bylaw or in a rule ratified under section 125(6) of the Strata Property Act. The same test applies to a move-in fee and a move-out fee. If your building quotes one, ask which bylaw or rule it comes from.' },
      { type: 'callout', tone: 'note', title: 'Not legal advice', text: 'This is a summary of the regulation, not legal advice. If you think a fee is unreasonable, your strata\'s bylaws and the Civil Resolution Tribunal are the places to look.' },
      { type: 'h2', id: 'parking', text: 'Moving truck parking in Vancouver: loading bays and street permits' },
      { type: 'p', text: 'Without a loading bay, the truck needs a legal spot as close to the entrance as possible: every extra metre of carry is paid for in time. On metered or restricted streets in the City of Vancouver, you can reserve the space with a temporary street occupancy permit.' },
      { type: 'list', items: [
        'Apply early. The City asks for at least 7 to 10 business days from payment to issue the permit.',
        'Have the exact location, the existing parking rules (meters or reserved parking) and the date and time ready.',
        'A City crew puts up the no-parking signs 1 to 2 business days before the reserved time.',
        'The permit is for the moving truck, not for the crew\'s cars, and it cannot be used to move a car that was already legally parked there.',
        'Fees are set by bylaw and change, so check the current amount on the City\'s page when you apply.',
      ] },
      { type: 'p', text: 'Other cities run their own process. For the North Shore, for example, the City of North Vancouver issues street use permits. If you are moving between cities, check both. Moving in Burnaby? See our [Burnaby movers](/burnaby-movers) page for local details.' },
      { type: 'h2', id: 'measure', text: 'Will your furniture fit in the elevator? Measure the week before' },
      { type: 'checklist', items: [
        'Measure the elevator door and cab (width, depth and height, including the ceiling hatch if your building allows it to be opened).',
        'Measure your sofa, mattress, wardrobe and any desk that does not come apart, and compare.',
        'Pack in boxes that stack, and keep each box liftable by one person. Loose bags and open bins slow every elevator trip.',
        'Label boxes by room so the crew can unload floor by floor without stopping to ask.',
        'Keep the elevator fob, parking pass and both building contacts in your hand, not in a box.',
      ] },
      { type: 'image', src: '/burnaby/burnaby-move-apartment-boxes.jpg', alt: 'A Stonegate mover carrying a blanket-wrapped dresser up the truck ramp during an apartment move, with packed boxes and bags on the sidewalk', caption: 'An apartment move in Burnaby: furniture goes onto the truck wrapped, and packed boxes wait by the ramp so each trip is full.', portrait: true },
      { type: 'h2', id: 'moving-day', text: 'Condo moving day: elevator, wall pads and the final walk-through' },
      { type: 'list', ordered: true, items: [
        'Meet the crew at the entrance with the fob and confirm the elevator is on service mode with pads up.',
        'Walk the crew through what is going and what is staying, and point out anything fragile or heavy.',
        'The crew wraps furniture inside the unit and protects floors and door frames before carrying out.',
        'The elevator stays dedicated to the move while loading, so trips are full and the window is used well.',
        'At the new building, repeat the elevator check, then place furniture room by room.',
        'Before the crew leaves, walk the common areas with the building manager if a deposit is involved.',
      ] },
      { type: 'callout', tone: 'crew', title: 'How we handle condo moves', text: 'In a tower, the elevator window is the whole schedule, so we size the crew to finish inside your booking. Blankets, straps, dollies and floor and door-frame protection come on every move, and furniture is wrapped inside the unit before it goes into the hallway. Tell us the floor, the building\'s move hours and how far the truck parks from the door when you book.' },
    ],
    faqs: [
      { q: 'Do I need to book the elevator to move into a condo?', a: 'In most Vancouver condo buildings, yes. Moves are only allowed with a reserved elevator, usually on service mode with wall pads, and often only during set move hours. Book it with your strata or property manager before you book the movers.' },
      { q: 'How far ahead should I book the elevator in a Vancouver condo?', a: 'As soon as you have a moving date, and before you book the movers. Weekend and end-of-month slots go first. Book both the building you are leaving and the one you are moving into.' },
      { q: 'Can a strata charge a move-in fee in BC?', a: 'Yes, if it is reasonable and set out in a bylaw or a ratified rule, under section 6.9 of the Strata Property Regulation. Ask your strata which bylaw or rule the fee comes from.' },
      { q: 'Can a strata charge a move-out fee in BC?', a: 'A move-out fee is a user fee like a move-in fee, so the same rule applies: it must be reasonable and set out in a bylaw or a rule ratified at a general meeting.' },
      { q: 'What is a certificate of insurance for movers?', a: 'A document from the moving company\'s insurer showing its liability coverage. Some buildings require one on file before they let a moving crew in, so ask your building what it needs and pass the details to your movers when you book.' },
      { q: 'Do I need a permit to park a moving truck in Vancouver?', a: 'If there is no loading bay and you need a metered or restricted space, you can reserve it with a City of Vancouver temporary street occupancy permit. Apply at least 7 to 10 business days ahead.' },
      { q: 'How many movers do I need for a condo move?', a: 'Two movers for a studio, 1-bedroom or 2-bedroom condo. For anything bigger, we recommend 3 movers. A short elevator booking can also be a reason to add a third mover.' },
      { q: 'How long does a condo move take?', a: 'With 2 movers, a 1-bedroom condo takes 3 to 6 hours on average and a 2-bedroom 4 to 9 hours. Elevator waits, the walk from the loading bay and unpacked boxes push it to the high end. See [how long it takes to move](/guides/how-long-does-it-take-to-move-a-house) for the full breakdown.' },
    ],
    sources: [SOURCE.strataRegulation, SOURCE.vancouverStreetPermit, SOURCE.cnvStreetUse],
    related: [
      { href: '/apartment-moving', label: 'Apartment & Condo Moving', text: 'How we handle elevator bookings, loading bays and walk-ups.' },
      { href: '/locations/vancouver', label: 'City of Vancouver Movers', text: 'Downtown, Yaletown, West End and East Van moves.' },
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Hourly rates for 2 and 3 movers, and a quick estimate by home size.' },
    ],
  },

  {
    slug: 'office-relocation-checklist',
    title: 'Office Relocation Checklist: How to Plan an Office Move in Vancouver',
    metaTitle: 'Office Relocation Checklist: How to Plan an Office Move',
    description: 'Office relocation checklist for Vancouver businesses: moving timeline, labelling, IT, minimizing downtime and who to notify of your new address in BC.',
    keywords: [
      "office relocation checklist",
      "office move checklist",
      "how to plan an office move",
      "office relocation Vancouver",
      "office moving timeline",
      "business relocation checklist",
      "how to minimize downtime during an office move",
      "labelling for an office move",
      "change business address BC",
      "office IT relocation checklist",
    ],
    takeaways: [
      "Start 6 to 8 weeks ahead with the new floor plan and an inventory of everything that moves.",
      "Book the freight elevators and loading docks at both buildings, and schedule the move after close or on a weekend.",
      "Number every workstation on the floor plan and label each desk, chair, box and device with that number.",
      "Disconnect IT the day before, set up to the plan, and test before staff arrive.",
      "After the move, update your address with the CRA, BC Registries, your city business licence, Google Business Profile and your website.",
    ],
    short: 'Office relocation checklist',
    answer: 'Start with the new floor plan and an inventory of everything that moves. Book the elevators and loading docks at both buildings, schedule the move outside business hours, and give every desk, chair and box a label that matches a spot on the new plan. Disconnect IT the day before, move after close, set up to the plan and test before staff arrive the next morning.',
    hero: { src: '/guides/vancouver-downtown-office-tower.jpg', alt: 'A glass office tower at Bentall Centre in downtown Vancouver', pos: 'center 30%', credit: BENTALL_CREDIT },
    published: '2026-11-08',
    updated: '2026-11-08',
    reviewed: '2026-11-08',
    body: [
      { type: 'h2', id: 'six-weeks', text: 'Office relocation timeline: 6 to 8 weeks before' },
      { type: 'checklist', items: [
        'Get the new floor plan and mark where every team, desk, cabinet and printer goes.',
        'Make an inventory of what is moving, what is being replaced and what is being disposed of or donated.',
        'Read the move rules for both buildings: elevator bookings, loading dock times, after-hours access and insurance requirements.',
        'Ask both building managers whether movers must provide a certificate of insurance, and to whom.',
        'Bring in your IT provider early: internet at the new address, phones, network cabling and when equipment can be disconnected.',
        'Pick one person who makes decisions on moving day and give the movers their number.',
      ] },
      { type: 'h2', id: 'four-weeks', text: '3 to 4 weeks before: book the movers, elevators and loading docks' },
      { type: 'checklist', items: [
        'Book the movers for a time outside business hours, usually after close on a Friday or over a weekend.',
        'Reserve the freight elevator and loading dock at both buildings for the same window.',
        'Tell staff the timeline: when to pack their desk, what to take home, and when they start at the new office.',
        'Tell clients and suppliers the new address and the date it takes effect, and arrange mail forwarding.',
        'Order boxes, labels and crates. Book [packing services](/packing-services) if files, supplies or a kitchen need packing for you.',
      ] },
      { type: 'h2', id: 'labelling', text: 'How to label desks and equipment for an office move' },
      { type: 'p', text: 'Labels are what let a crew set up a floor without asking where things go. Give every workstation a number on the new floor plan and use that number on everything that belongs to it.' },
      { type: 'quote', text: 'Labels are what let a crew set up a floor without asking where things go.' },
      { type: 'table', head: ['Item', 'Label with', 'Tip'], rows: [
        ['Desk', 'Workstation number, e.g. 2-14 (floor 2, desk 14)', 'Put the label on the top and the side, so it is visible when stacked.'],
        ['Chair', 'Same workstation number', 'Chairs get mixed up first. Label the back of the seat.'],
        ['Boxes from a desk', 'Workstation number and the person\'s name', 'One person, one colour of tape, if teams are large.'],
        ['Monitors and computers', 'Workstation number, plus "IT"', 'Bag and label cables with the device they belong to.'],
        ['Shared rooms', 'Room name from the new plan, e.g. "Boardroom" or "Kitchen"', 'Tape a copy of the plan at the new entrance and on each floor.'],
        ['Do not move', 'A clear "STAYS" label', 'Anything left for the landlord or disposal is labelled, not assumed.'],
      ] },
      { type: 'h2', id: 'downtime', text: 'How to minimize downtime during an office move' },
      { type: 'list', items: [
        'Pack desks on the last afternoon and keep one or two people working on laptops until close.',
        'Disconnect and pack computers the evening before or at close, with cables bagged per device.',
        'Move furniture first, then boxes, so desks are standing when the boxes arrive at each spot.',
        'Have the crew set up to the floor plan: desks, chairs and boardroom tables placed, not just dropped.',
        'Reconnect and test IT before anyone arrives the next morning.',
      ] },
      { type: 'image', src: '/burnaby/burnaby-move-crew-loading.jpg', alt: 'Two Stonegate movers loading the truck in the evening, one inside the truck and one on the ramp with a hand truck', caption: 'Evening loading. After-hours moves keep the office open during the working day.', portrait: true },
      { type: 'h2', id: 'moving-day', text: 'Office moving day checklist' },
      { type: 'checklist', items: [
        'Confirm elevator and dock bookings with both buildings in the morning.',
        'Walk the crew lead through the old office: what moves, what stays, what is fragile.',
        'Have the decision maker at the new office with the floor plan when the first load arrives.',
        'Check every workstation against the plan before the crew leaves.',
        'Do a last walk-through of the old space so nothing is left behind.',
      ] },
      { type: 'h2', id: 'notify', text: 'Who to notify when your business moves in BC' },
      { type: 'p', text: 'A new office means a new business address, and several records have to follow it. Most can be updated online.' },
      { type: 'table', head: ['Who', 'What to update', 'How'], rows: [
        ['Canada Revenue Agency', 'Mailing, physical and books-and-records addresses', 'Online in My Business Account, with the Manage address service.'],
        ['BC Registries', 'Registered and records office addresses of a BC company', 'File a change of address for the company with BC Registries.'],
        ['Your city\'s licence office', 'The address on your business licence', 'In Vancouver, update your business licence information with the City. Check zoning for the new space before you sign the lease.'],
        ['Google Business Profile', 'Address, map pin and hours', 'Update it on the day you open, so customers and search results find the new office.'],
        ['Your website and directories', 'Address in the footer, contact page and listings', 'Keep the name, address and phone identical everywhere.'],
        ['Banks, insurers, suppliers and clients', 'Billing, delivery and policy addresses', 'Send one notice with the new address and the date it takes effect.'],
      ] },
      { type: 'callout', tone: 'crew', title: 'How we handle office moves', text: 'We take desks, chairs, filing cabinets and boardroom tables apart where needed, wrap them, and set them up to your floor plan at the new space. Send us the plan before moving day and have one person on site who can answer "where does this go?".' },
    ],
    faqs: [
      { q: 'How far in advance should you plan an office relocation?', a: 'Six to eight weeks ahead is comfortable for a small office. It leaves time for building bookings, IT setup at the new address and telling staff and clients.' },
      { q: 'How do you minimize downtime during an office move?', a: 'Move after close or over a weekend, pack desks on the last afternoon, disconnect IT at close, and have the movers set up to the new floor plan so you can reconnect and test before staff arrive.' },
      { q: 'Who do I notify when my business changes address in BC?', a: 'The CRA (My Business Account), BC Registries for a BC company\'s registered and records office, your city\'s business licence office, your Google Business Profile and website, and your bank, insurer, suppliers and clients.' },
      { q: 'Do I need to update my business licence if I move my office in Vancouver?', a: 'Yes. The address on a City of Vancouver business licence has to be updated, and the new location has to meet zoning, so check zoning before you sign the lease.' },
      { q: 'Can the move happen after business hours?', a: 'Yes. Most office moves are scheduled after close or on a weekend so the business keeps working. Book the elevators and loading docks at both buildings for the same window.' },
      { q: 'Do movers set up the desks?', a: 'We take apart, move and set up desks, chairs and boardroom tables to your new floor plan. Computers and network equipment should be disconnected and reconnected by your IT provider.' },
    ],
    sources: [
      { label: 'Canada Revenue Agency: Maintain your business (change a business address)', href: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/changes-your-business.html' },
      { label: 'BC Registries: Corporate registry forms and fees (change of address)', href: 'https://www2.gov.bc.ca/gov/content/employment-business/business/managing-a-business/permits-licences/businesses-incorporated-companies/corporate-forms' },
      { label: 'City of Vancouver: Update information on your business licence account', href: 'https://vancouver.ca/doing-business/update-information-on-your-business-licence-account.aspx' },
    ],
    related: [
      { href: '/office-moving', label: 'Office Moving', text: 'Desks, workstations and boardrooms moved and set up to your floor plan.' },
      { href: '/commercial-moving', label: 'Commercial Moving', text: 'Stores, showrooms, studios and employee relocation.' },
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Hourly rates for 2 and 3 movers, with a 3-hour minimum.' },
    ],
  },

  {
    slug: 'how-long-does-it-take-to-move-a-house',
    title: 'How Long Does It Take to Move a House in Vancouver?',
    metaTitle: 'How Long Does It Take to Move a House? Times by Home Size',
    description: 'How long a move takes by home size: 1-bedroom 3 to 6 hours, 2-bedroom 4 to 9 hours, bigger homes 6 hours to a full day, and how many movers you need.',
    keywords: [
      "how long does it take to move a house",
      "how long does a move take",
      "how long does it take to move a 1 bedroom apartment",
      "how long does it take to move a 2 bedroom apartment",
      "how long does it take to move a 3 bedroom house",
      "how many movers do I need",
      "how many movers for a 3 bedroom house",
      "how long do movers take Vancouver",
      "moving time estimate",
      "what makes a move take longer",
    ],
    takeaways: [
      "1-bedroom: 3 to 6 hours on average with 2 movers.",
      "2-bedroom apartment: 4 to 9 hours on average with 2 movers.",
      "Anything bigger: 3 movers and a 26 ft truck, about 6 hours to a full day.",
      "Access decides where you land in the range: stairs, elevators, packing and how close the truck parks.",
      "Parking the truck even 10 metres further away lengthens every trip, at both homes.",
    ],
    short: 'How long does moving take?',
    answer: 'With 2 movers, a 1-bedroom move takes 3 to 6 hours on average and a 2-bedroom 4 to 9 hours. For anything bigger than a 2-bedroom apartment we recommend 3 movers and our 26 ft truck, and those moves run from about 6 hours to a full day. Where your move lands in the range depends on access more than on size: stairs, the elevator, how far the truck parks from the door and whether everything is packed.',
    hero: { src: '/hero-truck-home-natural.jpg', alt: 'The Stonegate moving truck parked in the driveway of a house in Metro Vancouver', pos: '70% center' },
    published: '2026-11-08',
    updated: '2026-11-08',
    reviewed: '2026-11-08',
    body: [
      { type: 'h2', id: 'by-size', text: 'How long does a move take? Average times by home size' },
      { type: 'table', head: ['Home', 'Recommended crew', 'Truck', 'Average time'], rows: [
        ['Studio', '2 movers', 'Moving truck', 'Usually close to the 3-hour minimum'],
        ['1 bedroom', '2 movers', 'Moving truck', '3 to 6 hours'],
        ['2-bedroom apartment', '2 movers', 'Moving truck', '4 to 9 hours'],
        ['Anything bigger: 3+ bedrooms, houses and larger townhouses', '3 movers', '26 ft truck', 'About 6 hours to a full day'],
      ], caption: 'Averages from our own moves within Metro Vancouver. The ranges are wide on purpose: the same home size can be an easy move or a hard one, as explained below.' },
      { type: 'p', text: 'The low end of each range is a move with everything packed, an elevator or ground-floor entrance at both ends and the truck parked right outside. The high end is the same home with stairs, a shared elevator, a long carry from the truck or packing still to do on the day. Bigger homes vary the most: a 3-bedroom house with a driveway can finish in 6 hours, while a 4-bedroom with stairs, a full garage and a tight street can take the whole day.' },
      { type: 'h3', text: 'How long does it take to move a 1-bedroom apartment?' },
      { type: 'p', text: '3 to 6 hours on average with 2 movers. Closer to 3 hours with everything packed, an elevator booked and the truck at the door; closer to 6 with a walk-up, a shared elevator or a long carry.' },
      { type: 'h3', text: 'How long does it take to move a 2-bedroom apartment?' },
      { type: 'p', text: '4 to 9 hours on average with 2 movers. The range is wide because a 2-bedroom can be a ground-floor suite or a top-floor walk-up, with or without packing left to do.' },
      { type: 'h3', text: 'How long does it take to move a 3-bedroom house?' },
      { type: 'p', text: 'With 3 movers and our 26 ft truck, about 6 hours to a full day. A house with a driveway and everything packed sits at the low end; stairs, a full garage, a basement or a tight street push it towards a full day. Bigger homes take longer still.' },

      { type: 'h2', id: 'how-many-movers', text: 'How many movers do I need?' },
      { type: 'list', items: [
        '**Studio, 1-bedroom or 2-bedroom apartment: 2 movers.** Two people can carry everything in a home this size, and a third would often wait for the elevator or the doorway.',
        '**Anything bigger than a 2-bedroom apartment: 3 movers and our 26 ft truck.** That covers 3-bedroom homes and up, houses and larger townhouses. More furniture, more rooms and usually a garage or storage room mean more trips, and one bigger truck avoids a second run.',
      ] },
      { type: 'p', text: 'We run two trucks, a 16 ft and a 26 ft, and send the one that fits your move, so everything goes in one trip.' },
      { type: 'p', text: 'A third mover often costs less overall, not more. At $170/hr for 3 movers against $130/hr for 2, the bigger crew is cheaper as soon as it finishes about a quarter faster, and on bigger homes it usually does. Compare both crews and get a quick estimate on the [moving rates](/pricing/moving) page.' },

      { type: 'h2', id: 'truck-distance', text: 'Why truck parking distance changes your moving time' },
      { type: 'p', text: 'A move is not one long carry. It is dozens to hundreds of round trips between your door and the truck: every box, chair, lamp and mattress goes out and the mover walks back for the next one. Then the same trips happen again at the new home. That is why a small change in distance has a big effect on time.' },
      { type: 'quote', text: 'If the truck parks just 10 metres further away, every round trip gets 20 metres longer, at both addresses, for every item in your home.' },
      { type: 'callout', tone: 'tip', title: 'Even 10 metres matters', text: 'Ten extra metres sounds like nothing, but it repeats on every trip, at both homes. Over a full move that adds up to a noticeable amount of extra time on the bill, which makes a reserved loading bay or a legal spot right at the entrance one of the cheapest ways to shorten your move.' },
      { type: 'checklist', items: [
        'Reserve the loading bay at both buildings, or the closest legal parking to the entrance.',
        'Tell us if the truck cannot get close: underground parking with low clearance, a narrow lane, a long driveway or a complex with no visitor parking.',
        'In the City of Vancouver, metered or restricted street space can be reserved with a temporary street occupancy permit. See our [condo moving checklist](/guides/vancouver-condo-moving-checklist) for how.',
        'Move your own cars out of the driveway and the spot in front of the door the night before.',
      ] },

      { type: 'image', src: '/crew-wrapping-furniture.jpg', alt: 'A Stonegate mover inside the truck placing blanket-wrapped furniture against the wall', caption: 'Inside the truck: every wrapped piece is a separate trip from the door, so the distance from the entrance to the ramp repeats on every one.', portrait: true },

      { type: 'h2', id: 'what-adds-time', text: 'What makes a move take longer?' },
      { type: 'table', head: ['Condition', 'Why it adds time', 'What helps'], rows: [
        ['Stairs or a walk-up', 'Every piece is carried by hand, floor by floor, at one or both ends. Each extra flight slows every trip.', 'Tell us the floor and the number of stairs at both addresses when you book.'],
        ['Shared or small elevator', 'Waiting for the elevator between loads, or many small trips in a small cab.', 'Book the elevator on service mode for your move window.'],
        ['Short elevator booking', 'If the booking ends before the last load, the move stops until it is extended.', 'Book a longer window, or choose 3 movers so the move fits.'],
        ['Long hallways and lobbies', 'Some buildings have a long walk from the elevator to the loading bay or the door.', 'Mention it when booking, so the crew size fits.'],
        ['Boxes not packed', 'Packing on the day is slower than carrying, and loose items, open bins and bags cannot be stacked.', 'Pack and close everything before we arrive, or book [packing services](/packing-services).'],
        ['Furniture to take apart', 'Bed frames, tables, wardrobes and some desks are taken apart, then rebuilt at the new home.', 'List them when booking so the time is planned in.'],
        ['Heavy or awkward items', 'Pianos, safes, large sectionals and appliances need more people, more care and sometimes extra equipment.', 'Tell us in advance. Some items are covered by [specialty moving](/specialty-moving).'],
        ['Garage, storage locker, shed, balcony', 'Often the fullest spaces in a home, and the ones people forget to mention.', 'Include them in your list, not just the bedrooms.'],
        ['Distance and traffic between homes', 'The clock keeps running during the drive, and bridges, tunnels and rush hour change it.', 'Morning starts usually beat afternoon traffic.'],
        ['Extra stops', 'A storage unit or a second address adds a stop, a load and an unload.', 'Tell us about every stop when booking.'],
        ['Items not on the list', 'Extra furniture on the day can mean the truck fills up before the end.', 'Send a complete list so we bring the right truck.'],
        ['Building not ready', 'No fob or key, an elevator not reserved, or the previous resident still moving out.', 'Confirm keys and bookings with both buildings the day before.'],
        ['Rain', 'More wrapping for furniture and more care on wet ramps and floors.', 'Have the entrance clear and a spot inside for boxes.'],
      ] },

      { type: 'h2', id: 'cost', text: 'How moving time affects the cost' },
      { type: 'table', head: ['Home', 'Crew and rate', 'At average time'], rows: [
        ['1 bedroom', '2 movers, $130/hr', '$390 to $780 for 3 to 6 hours'],
        ['2-bedroom apartment', '2 movers, $130/hr', '$520 to $1,170 for 4 to 9 hours'],
        ['Bigger homes', '3 movers + 26 ft truck, $170/hr', 'From $1,020 for 6 hours, more for a full day'],
      ], caption: 'Plus GST and a one-time flat travel fee. 3-hour minimum. Your actual cost depends on the hours worked.' },
      { type: 'p', text: 'The clock starts when the crew arrives at your pickup address and stops when the last piece is in place at the new home. The drive to you and back is covered by the one-time travel fee, which we explain before you book.' },

      { type: 'h2', id: 'faster', text: 'How to make your move faster' },
      { type: 'checklist', items: [
        'Get the truck as close to the entrance as possible at both addresses.',
        'Book the elevator, on service mode, for long enough at both buildings.',
        'Have every box packed, taped and stacked near the door before the crew arrives.',
        'Take apart what you can yourself, and keep the screws in a labelled bag.',
        'Label boxes by room so unloading never stops for questions.',
        'Send a full list when you book, including the garage, storage and balcony.',
        'Choose 3 movers for anything bigger than a 2-bedroom apartment.',
      ] },
      { type: 'callout', tone: 'crew', title: 'How we plan a move', text: 'We recommend the crew and truck from your home size and the access at both addresses: floors, stairs, elevators and where the truck can park. The more of that you tell us when you book, the closer the plan is to the real moving day.' },
    ],
    faqs: [
      { q: 'How long does it take to move a 1-bedroom apartment?', a: '3 to 6 hours on average with 2 movers. It is at the low end when everything is packed and the truck parks at the door, and at the high end with stairs, elevator waits or a long carry.' },
      { q: 'How long does a 2-bedroom move take?', a: '4 to 9 hours on average with 2 movers, depending on the access at both addresses and how much is packed.' },
      { q: 'How many movers do I need for a 3-bedroom house?', a: 'We recommend 3 movers and our 26 ft truck for anything bigger than a 2-bedroom apartment. These moves take from about 6 hours to a full day, depending on stairs, distance and how much is moving.' },
      { q: 'How many movers do I need for a 2-bedroom apartment?', a: 'Two movers. We recommend a third mover only for homes bigger than a 2-bedroom apartment.' },
      { q: 'How long does it take to move a 4-bedroom house?', a: 'Expect the upper end of the 6-hours-to-a-full-day range with 3 movers and our 26 ft truck, especially with stairs, a full garage or a long carry from the truck. Send us a full list for a closer estimate.' },
      { q: 'Does it matter where the truck parks?', a: 'Yes, a lot. Every item is a round trip between the door and the truck, at both homes. If the truck parks even 10 metres further away, every trip gets longer and the move can take noticeably more time.' },
      { q: 'When does the clock start?', a: 'When the crew arrives at your pickup address. It stops when the last piece is in place at the new home.' },
    ],
    related: [
      { href: '/residential-moving', label: 'House Moving', text: 'House and townhouse moves across Metro Vancouver.' },
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Hourly rates for 2 and 3 movers, and a quick estimate by home size.' },
      { href: '/packing-services', label: 'Packing Services', text: 'Have it boxed before the crew arrives.' },
    ],
  },
  {
    slug: '2-vs-3-movers',
    title: '2 vs. 3 Movers: Which Is More Cost-Effective?',
    metaTitle: '2 vs 3 Movers: Which Is Cheaper? The Break-Even Math',
    description: 'Is a third mover worth it? The break-even math with real Vancouver rates, why 3 movers can never be cheaper on short moves, and when a bigger crew saves you money.',
    keywords: [
      "2 vs 3 movers",
      "is it worth getting 3 movers",
      "how many movers do I need",
      "2 movers or 3 movers",
      "are 3 movers faster than 2",
      "how many movers for a 2 bedroom apartment",
      "how many movers for a 3 bedroom house",
      "cost of 3 movers vs 2 movers",
      "hourly movers Vancouver cost",
      "how to save money on movers",
    ],
    takeaways: [
      "At $130/hr for 2 movers and $170/hr for 3, the third mover adds $40 an hour: 50% more people for 31% more money.",
      "3 movers are cheaper overall once they finish at least about 24% faster than 2 would.",
      "With a 3-hour minimum, 3 movers cost at least $510, so for any move 2 movers finish in under about 4 hours, 2 is always cheaper.",
      "The third mover pays off most on bigger homes, with heavy two-person furniture, and when an elevator booking has a hard end time.",
      "Every minute of driving between homes costs more with 3 movers on the clock, and nobody is carrying anything.",
    ],
    short: '2 or 3 movers?',
    answer: 'For a studio, a 1-bedroom or a 2-bedroom apartment, 2 movers are usually the cheaper choice. For anything bigger, 3 movers usually cost less overall even at a higher hourly rate. With our rates, 2 movers at $130/hr and 3 at $170/hr, the third mover adds $40 an hour, so the bigger crew wins as soon as it finishes about a quarter faster. It cannot win on short moves: with the 3-hour minimum, 3 movers cost at least $510, which 2 movers only reach after almost 4 hours of work.',
    hero: { src: '/about/photo-3.jpg', alt: 'Three Stonegate movers standing in front of the moving truck', pos: 'center 60%' },
    published: '2026-11-14',
    updated: '2026-11-20',
    reviewed: '2026-11-20',
    body: [
      { type: 'h2', id: 'third-mover-cost', text: 'What a third mover actually costs' },
      { type: 'p', text: 'Most people compare the two hourly rates and stop there: $170 is more than $130, so 3 movers must be more expensive. The more useful number is the difference. The truck, the equipment and the travel fee are there either way, so the third mover adds **$40 an hour**.' },
      { type: 'table', head: ['', '2 movers', '3 movers'], rows: [
        ['Hourly rate', '$130/hr', '$170/hr'],
        ['Cost per mover per hour', '$65', 'about $57'],
        ['What the extra mover adds', '', '+$40/hr, +31% cost, +50% people'],
        ['Minimum charge (3 hours)', '$390', '$510'],
      ], caption: 'Our rates, plus GST. Both crews come with a fully equipped truck and the same one-time travel fee.' },
      { type: 'p', text: 'So the question is not "is $170 more than $130?" but "does one more person speed the move up by more than the 31% they add to the rate?" A third person is 50% more hands, so they have room to spare, but only when the move has enough work to keep three people busy.' },
      { type: 'quote', text: 'The third mover adds 50% more people for 31% more money. On a big move, that is the cheapest hour you can buy.' },

      { type: 'h2', id: 'break-even', text: 'The break-even: when 3 movers are cheaper than 2' },
      { type: 'p', text: '3 movers cost less overall when they finish in **76% or less of the time 2 movers would take**, which means at least about 24% faster. The table turns that into hours.' },
      { type: 'table', head: ['If 2 movers would take', '2 movers cost', '3 movers are cheaper if they finish within'], rows: [
        ['3 hours', '$390', 'Never: 3 movers cost at least $510'],
        ['4 hours', '$520', 'About 3 hours (the minimum)'],
        ['5 hours', '$650', '3 h 49 min'],
        ['6 hours', '$780', '4 h 35 min'],
        ['7 hours', '$910', '5 h 21 min'],
        ['8 hours', '$1,040', '6 h 7 min'],
        ['10 hours', '$1,300', '7 h 39 min'],
      ], caption: 'Labour only, before GST and the travel fee, which are the same for both crews. Rates: $130/hr for 2 movers, $170/hr for 3.' },
      { type: 'p', text: 'Two things stand out. On short moves the 3-hour minimum decides it: a third mover cannot save money on a move 2 people finish in under about 4 hours, however fast they are. On long moves the margin grows: an 8-hour job only has to drop by under 2 hours for the third mover to pay for themselves, and on a big house that is a small ask.' },

      { type: 'h2', id: 'why-faster', text: 'Why 3 movers are faster than 2 on big moves' },
      { type: 'p', text: 'A third mover is not just one more pair of arms. It changes how the crew works.' },
      { type: 'list', items: [
        '**Two-person pieces stop the whole crew of 2.** A sofa, dresser, fridge or washer needs two people. With a crew of 2, every one of those pieces means nobody else is carrying, wrapping or loading. With 3, two carry the big piece while the third keeps boxes moving.',
        '**Someone can stay in the truck.** With 2 movers, both carry and both stack, so they climb in and out of the truck all day. With 3, one person can build the load inside the truck while the other two keep bringing pieces. A well-built load is also tighter, which matters when the home only just fits the truck.',
        '**Wrapping and taking apart happen in parallel.** Bed frames, tables and wardrobes have to be taken apart and every piece of furniture wrapped. With 3, that work runs alongside the carrying instead of in between.',
        '**Elevator trips get fuller.** In a condo, a crew of 3 can fill the cab on every trip while the next load is staged at the elevator door.',
      ] },
      { type: 'image', src: '/crew-loading-ramp.jpg', alt: 'Stonegate movers carrying wrapped furniture up the truck ramp', caption: 'Big wrapped pieces take two people. With a crew of 3, the third keeps the rest of the move going while they carry.' },

      { type: 'h2', id: 'when-2-wins', text: 'When 2 movers are the better deal' },
      { type: 'list', items: [
        '**Small homes.** Studios, 1-bedrooms and most 2-bedroom apartments. There is not enough work for three people, and the 3-hour minimum makes the third mover expensive.',
        '**One narrow staircase.** If only one person can use the stairs at a time, a third mover often waits on the landing instead of carrying.',
        '**A small, shared elevator with no booking.** When the elevator is the slowest part of the move, more people do not make it come faster.',
        '**Long drives between homes.** The clock runs while the truck drives, and nobody is carrying. A 30-minute drive costs $65 with 2 movers and $85 with 3; a full hour costs $40 more with 3. On a long-distance day, that adds up.',
        '**Mostly boxes, little furniture.** Boxes are one-person carries, so a two-person crew rarely has to stop and wait for each other.',
      ] },

      { type: 'h2', id: 'when-3-wins', text: 'When 3 movers save you money' },
      { type: 'list', items: [
        '**Anything bigger than a 2-bedroom apartment.** 3-bedroom homes, houses and larger townhouses have the volume to keep three people busy all day. This is what we recommend, with our 26 ft truck.',
        '**Heavy furniture.** Sectionals, dressers, solid wood tables, appliances: every two-person piece is where a crew of 2 loses time.',
        '**A hard end time.** If the strata gives you a fixed elevator window, a crew that runs over means a second booking, a second move day or extra fees. A bigger crew is insurance. See our [condo moving checklist](/guides/vancouver-condo-moving-checklist) for how elevator bookings work.',
        '**Garages, basements and storage rooms.** These are the spaces people forget to count, and they are often packed full of heavy, awkward things.',
        '**A same-day handover.** If you have to be out by a set time, or the new place is only available from a set time, the faster crew is the safer choice.',
      ] },
      { type: 'callout', tone: 'crew', title: 'What we recommend', text: 'We suggest 2 movers for studios, 1-bedrooms and 2-bedroom apartments, and 3 movers for anything bigger. When a smaller home has stairs at both ends, heavy furniture or a tight elevator window, we may suggest a third mover there too. Tell us the floors, the elevator booking and the biggest pieces when you book, and we will tell you which crew makes sense.' },

      { type: 'h2', id: 'examples', text: 'Three examples' },
      { type: 'h3', text: 'A 1-bedroom condo with an elevator booked at both ends' },
      { type: 'p', text: 'This is a typical 2-mover move. If it takes 2 movers about 4 hours ($520), 3 movers would have to finish in about 3 hours just to match, and a 1-bedroom rarely has enough work for that. **2 movers.**' },
      { type: 'h3', text: 'A 2-bedroom walk-up on the third floor with a heavy sofa and a solid wood dresser' },
      { type: 'p', text: 'Stairs at one end and two heavy pieces. Every trip down the stairs is slower, and the heavy pieces stop a crew of 2 each time. If 2 movers would take 7 hours ($910), 3 movers need to finish within 5 h 21 min. That is plausible but not certain, so this is the one to ask us about with the details. **It depends: tell us the floors and the big pieces.**' },
      { type: 'h3', text: 'A 4-bedroom house with a full garage' },
      { type: 'p', text: 'Plenty of work for three people, lots of two-person furniture and a garage nobody has emptied in years. If 2 movers would take 10 hours ($1,300), 3 movers only need to finish within 7 h 39 min to be cheaper, and they also finish in daylight. **3 movers and the 26 ft truck.**' },

      { type: 'h2', id: 'our-moves', text: 'What we actually sent: crew by home size' },
      { type: 'p', text: 'This is our own job calendar for the fall of 2026, every move where we recorded the city, the home size and the crew. Most 1 and 2-bedroom moves went with 2 movers, as the maths above suggests. Bigger homes mostly went with 3, and two of them, a 4+ bedroom and a 3-bedroom, with 4. There are exceptions, because every home is different: one 2-bedroom got a third mover, and one 3-bedroom went with 2.' },
      moveLogTable(),
      { type: 'h2', id: 'cut-cost', text: 'How to spend less, whichever crew you book' },
      { type: 'checklist', items: [
        'Pack and close every box before the crew arrives. Packing on the day is slower than carrying.',
        'Take apart what you can yourself and keep the screws in a labelled bag.',
        'Get the truck parked as close to the entrance as possible at both addresses.',
        'Book the elevator, on service mode, at both buildings.',
        'Send a complete list, including the garage, storage locker and balcony, so the crew and truck fit the move.',
        'Stack boxes near the door, and keep pets and kids clear of the route.',
      ] },
      { type: 'p', text: 'For how long each home size usually takes, see [how long it takes to move a house](/guides/how-long-does-it-take-to-move-a-house).' },
    ],
    faqs: [
      { q: 'Is it worth paying for 3 movers instead of 2?', a: 'On bigger moves, usually yes. With our rates, the third mover adds $40 an hour, so 3 movers are cheaper overall once they finish at least about 24% faster than 2. On homes bigger than a 2-bedroom apartment they usually do. On small moves they cannot, because of the 3-hour minimum.' },
      { q: 'Are 3 movers faster than 2?', a: 'On bigger homes, yes. With 3, two people can carry heavy pieces while the third keeps boxes moving or builds the load in the truck. On small homes, one narrow staircase or a slow shared elevator, the third mover often waits, so the gain is small.' },
      { q: 'How many movers do I need for a 2-bedroom apartment?', a: 'Usually 2. A third mover may make sense with stairs at both ends, very heavy furniture or a short elevator booking.' },
      { q: 'How many movers do I need for a 3-bedroom house?', a: 'We recommend 3 movers and our 26 ft truck for any home bigger than a 2-bedroom apartment.' },
      { q: 'Why can 3 movers never be cheaper on a short move?', a: 'Because of the 3-hour minimum. 3 movers cost at least $510 (3 hours at $170). 2 movers only reach $510 after almost 4 hours of work, so for any move 2 movers would finish in less than that, 2 is always cheaper.' },
      { q: 'Does the travel fee change with the crew size?', a: 'The travel fee covers the truck\'s drive to your pickup and back from your drop-off, and we tell you the exact amount before you book. The drive between your two homes is part of the move and is charged at the hourly rate of the crew you book.' },
    ],
    sources: [
      { label: 'Stonegate Moving Solutions: Moving rates', href: 'https://www.stonegatemoving.com/pricing/moving' },
    ],
    related: [
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Both crews, the 3-hour minimum and how the travel fee works.' },
      { href: '/guides/how-long-does-it-take-to-move-a-house', label: 'How Long Does a Move Take?', text: 'Average times by home size.' },
      { href: '/residential-moving', label: 'House Moving', text: 'House and townhouse moves with a crew of 3.' },
      { href: '/apartment-moving', label: 'Apartment & Condo Moving', text: 'Studios to three-bedroom suites, around elevator bookings.' },
    ],
  },
  {
    slug: 'what-size-moving-truck-do-i-need',
    title: 'What Size Moving Truck Do You Need?',
    metaTitle: 'What Size Moving Truck Do I Need? 16 ft vs 26 ft',
    description: 'Which moving truck fits your home: what a 16 ft and a 26 ft truck really hold, why two "16 ft" trucks can differ by 140 cubic feet, what fits under a 6.5 ft ceiling, and when a bigger truck saves money.',
    keywords: [
      "what size moving truck do I need",
      "moving truck size guide",
      "16 ft moving truck",
      "26 ft moving truck",
      "what fits in a 16 ft moving truck",
      "16 ft truck vs 26 ft truck",
      "moving truck cubic feet",
      "moving truck size for 2 bedroom apartment",
      "moving truck size for 3 bedroom house",
      "will a king mattress fit in a moving truck",
    ],
    takeaways: [
      "Studio to 2-bedroom apartment: a 16 ft truck. Anything bigger: a 26 ft truck.",
      "\"16 ft\" is the length, not the size: our 16 ft box holds 780 cubic feet, and some rental 16 ft trucks hold about 660.",
      "Inside height decides what stands upright. Under our 6.5 ft (78 in) ceiling, a king mattress fits on its long edge, not on its end.",
      "One bigger truck almost always beats two trips: the second trip puts the drive between homes on the clock twice more.",
      "In Metro Vancouver, access matters as much as size: underground parkades are usually too low for a moving truck, so book the loading bay or street space.",
    ],
    short: 'Which truck size?',
    answer: 'For a studio, 1-bedroom or 2-bedroom apartment, a 16 ft truck is usually enough. For anything bigger, such as a 3-bedroom home, a house or a larger townhouse, you want a 26 ft truck so everything goes in one trip. Our 16 ft truck has a box of 16 × 7.5 × 6.5 ft inside, 780 cubic feet, and a 26 ft box truck holds roughly twice that. When you hire movers, they choose the truck; your job is to give them a complete list, including the garage, storage and balcony.',
    hero: { src: '/crew-walking-truck.jpg', alt: 'A Stonegate mover walking a dolly beside the moving truck', pos: 'center 55%' },
    published: '2026-11-14',
    updated: '2026-11-14',
    reviewed: '2026-11-14',
    body: [
      { type: 'h2', id: 'by-home-size', text: 'Moving truck size by home size' },
      { type: 'table', head: ['Home', 'Truck', 'Crew'], rows: [
        ['Studio', '16 ft', '2 movers'],
        ['1 bedroom', '16 ft', '2 movers'],
        ['2-bedroom apartment', '16 ft', '2 movers'],
        ['Anything bigger: 3+ bedrooms, houses, larger townhouses', '26 ft', '3 movers'],
      ], caption: 'What we send for moves within Metro Vancouver. A 2-bedroom with a full storage locker or a garage can be the exception, which is why we ask for a complete list.' },
      { type: 'p', text: 'Bedrooms are only a shortcut. What fills a truck is furniture, and the rooms people forget: the storage locker, the balcony, the garage and the space under the stairs. A sparsely furnished 3-bedroom can hold less than a 2-bedroom that has been lived in for ten years.' },

      { type: 'h2', id: '16-ft', text: 'What a 16 ft moving truck really holds' },
      { type: 'p', text: 'Our 16 ft truck has a box of **16 ft long, 7.5 ft wide and 6.5 ft high inside**. That is 780 cubic feet, or about 29 cubic yards, with a flat floor from the door to the front wall.' },
      { type: 'image', src: '/truck-dimensions.jpg', alt: 'Illustration of a 16 ft moving truck box with its inside dimensions: 16 ft long, 7.5 ft wide and 6.5 ft high', caption: 'Illustration of our 16 ft truck\'s box: 16 ft long, 7.5 ft wide and 6.5 ft high inside, 780 cubic feet in all.' },
      { type: 'p', text: 'The length in a truck\'s name tells you less than you would think. Rental companies publish very different boxes under the same "16 ft" label: one lists about 658 cubic feet, another up to 800. Ours sits near the top of that range, about 120 cubic feet more than the smallest. That is roughly 40 medium moving boxes. If you are comparing quotes, or renting a truck yourself, ask for the inside dimensions, not just the length.' },
      { type: 'table', head: ['Truck', 'Inside (L × W × H)', 'Volume'], rows: [
        ['Our 16 ft truck', '16 × 7.5 × 6.5 ft', '780 cu ft'],
        ['A rental 16 ft (Budget, as listed)', '16 ft × 6 ft 3 in × 6 ft 7 in', 'about 658 cu ft'],
        ['A rental 16 ft (Penske, as listed)', 'up to 16 ft × 7 ft 7 in', 'up to 800 cu ft'],
        ['A rental 26 ft (U-Haul, as listed)', '26 ft 2 in × 8 ft 1 in × 8 ft 3 in', 'about 1,682 cu ft'],
      ], caption: 'Rental figures as published by each company or reported by U-Pack; see the sources below. Models and figures change, so check the truck you are actually getting.' },
      { type: 'h3', text: 'A quick way to picture 780 cubic feet' },
      { type: 'p', text: 'A medium moving box is about 3 cubic feet. 100 medium boxes are about 300 cubic feet, close to 40% of our 16 ft box, before a single piece of furniture goes in. In practice furniture never fills a box perfectly: legs, arms and odd shapes leave gaps that only careful stacking recovers. That is why a crew that builds the load well, floor to ceiling and in tiers, gets far more into the same truck.' },

      { type: 'image', src: '/truck-bed-loaded.jpg', alt: 'Inside a Stonegate moving truck: wood-lined walls with tie-down rings, flat boxes and pallets loaded on the floor', caption: 'Inside one of our trucks. Tie-down points along the walls let the crew strap each section of the load as it goes in, so nothing shifts on the road.', portrait: true },

      { type: 'h2', id: 'height', text: 'Inside height: what stands up, and what has to lie down' },
      { type: 'p', text: 'Length tells you how much fits. Height tells you how it fits. Our 16 ft box is 6.5 ft, or 78 inches, high inside. Most furniture travels standing up, because that is how it takes the least floor space, so the ceiling matters more than people expect.' },
      { type: 'table', head: ['Item', 'Size', 'Under a 78 in ceiling'], rows: [
        ['King mattress', '76 × 80 in', 'Stands on its long edge (76 in tall), with 2 in to spare. It does not fit standing on its end.'],
        ['California king mattress', '72 × 84 in', 'Fits on its long edge (72 in tall).'],
        ['Queen mattress', '60 × 80 in', 'Fits on its long edge (60 in tall) with plenty of room.'],
        ['Tall bookcases and wardrobes', 'over 78 in', 'Travel lying down or taken apart.'],
        ['Fridges', 'most are under 6 ft', 'Usually travel upright, strapped to the wall.'],
      ], caption: 'Mattress sizes are standard North American sizes. Measure anything tall before moving day.' },
      { type: 'p', text: 'This matters most if you rent a truck yourself. A king mattress that has to lie flat takes a big slice of floor space, and a wardrobe that will not stand has to be emptied and taken apart. Measure the tallest pieces before you choose the truck.' },

      { type: 'h2', id: '26-ft', text: 'When you need a 26 ft truck' },
      { type: 'p', text: 'A 26 ft box truck typically holds around 1,600 to 1,700 cubic feet, roughly twice our 16 ft, with a taller box that takes tall furniture standing up. It is the truck for 3-bedroom homes, houses and larger townhouses, and the one we send with a crew of 3 for those moves.' },
      { type: 'list', items: [
        '**Choose the bigger truck when in doubt.** Unused space at the back costs nothing. Running out of space costs a second trip.',
        '**But tell us about tight streets.** A 26 ft truck needs much more room to park and turn than a 16 ft. Narrow lanes, steep driveways, cul-de-sacs and streets lined with parked cars at either address are worth mentioning when you book, so we can plan where the truck goes.',
      ] },

      { type: 'h2', id: 'one-trip', text: 'Why one bigger truck beats two trips' },
      { type: 'p', text: 'With hourly movers, the clock runs from arrival at your pickup until the last piece is in place, including the drive between homes. A second trip adds two more drives: back to the old home and over to the new one again. If the drive between homes is 25 minutes, a second trip adds about 50 minutes of driving, roughly $108 with 2 movers or $142 with 3, plus the time to load and unload that second half. A truck that is big enough the first time avoids all of it.' },
      { type: 'quote', text: 'Empty space at the back of the truck is free. Running out of space costs a second trip.' },

      { type: 'h2', id: 'vancouver-access', text: 'Truck access in Metro Vancouver' },
      { type: 'p', text: 'In a city of condo towers and narrow streets, where the truck can park often matters as much as how big it is.' },
      { type: 'checklist', items: [
        'Ask both buildings for the loading bay clearance height. Underground parkades are built for cars and are usually far too low for a moving truck.',
        'If there is no usable loading bay, plan for street parking right at the entrance. In the City of Vancouver, metered or restricted spaces can be reserved with a temporary street occupancy permit.',
        'Tell us about lanes, gates, low trees, overhead wires and steep driveways at either address.',
        'Move your own cars out of the driveway and the spot by the entrance the night before.',
      ] },
      { type: 'p', text: 'Every metre between the truck and your door is walked twice for every item, at both homes. See [how long it takes to move a house](/guides/how-long-does-it-take-to-move-a-house) for how much parking distance adds, and our [condo moving checklist](/guides/vancouver-condo-moving-checklist) for elevator bookings and street permits.' },
      { type: 'callout', tone: 'crew', title: 'How we choose the truck', text: 'When you book, we choose the truck from your home size and your list: the furniture, the boxes and the rooms people forget, like the storage locker and the garage. 2 movers come with our 16 ft truck. For homes bigger than a 2-bedroom apartment, we send 3 movers and the 26 ft. The more complete your list, the surer we are that everything goes in one trip.' },
    ],
    faqs: [
      { q: 'What size moving truck do I need for a 2-bedroom apartment?', a: 'Usually a 16 ft truck. Our 16 ft box is 16 × 7.5 × 6.5 ft inside, 780 cubic feet. A 2-bedroom with a full storage locker, a garage or a lot of large furniture can need more, so send a complete list.' },
      { q: 'What size truck do I need for a 3-bedroom house?', a: 'A 26 ft truck. It holds roughly twice as much as a 16 ft and lets the whole house go in one trip. We send it with a crew of 3 for any home bigger than a 2-bedroom apartment.' },
      { q: 'How many cubic feet is a 16 ft moving truck?', a: 'It depends on the truck. Ours holds 780 cubic feet (16 × 7.5 × 6.5 ft inside). Rental 16 ft trucks are listed at anywhere from about 658 to 800 cubic feet, so always ask for the inside dimensions.' },
      { q: 'Will a king mattress fit in a moving truck?', a: 'Yes. A king mattress is 76 × 80 inches. In our 16 ft truck, with 78 inches of inside height, it stands on its long edge with 2 inches to spare. It does not fit standing on its end.' },
      { q: 'Is it better to get a bigger truck or make two trips?', a: 'A bigger truck, almost always. With hourly movers a second trip puts two extra drives on the clock, plus the extra loading and unloading.' },
      { q: 'Can a moving truck park in my building\'s underground parking?', a: 'Usually not. Underground parkades are built for cars and are too low for a moving truck. Ask the building for the loading bay clearance, or plan for street parking at the entrance.' },
    ],
    sources: [
      { label: 'U-Haul: 26ft Moving Truck Rental (inside dimensions and volume)', href: 'https://www.uhaul.com/Trucks/26ft-Moving-Truck/FN' },
      { label: 'Penske Truck Rental: 16 Foot Box Truck', href: 'https://www.pensketruckrental.com/commercial-truck-rental/commercial-trucks/light-duty-trucks/16-foot-box-truck' },
      { label: 'U-Pack: Frequently Asked Questions about Budget Trucks', href: 'https://www.upack.com/articles/frequently-asked-questions-about-budget-trucks' },
      { label: 'City of Vancouver: Temporary street occupancy permits', href: 'https://vancouver.ca/streets-transportation/reserve-metered-spaces.aspx' },
    ],
    related: [
      { href: '/guides/2-vs-3-movers', label: '2 vs. 3 Movers', text: 'Which crew is cheaper for your move.' },
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Both crews and trucks, and how the travel fee works.' },
      { href: '/residential-moving', label: 'House Moving', text: 'Houses and townhouses with our 26 ft truck.' },
    ],
  },
  {
    slug: '3-4-bedroom-house-moving-vancouver',
    title: 'Moving a 3- or 4-Bedroom House in Vancouver: What to Plan Before Moving Day',
    metaTitle: '3 & 4 Bedroom House Moving in Vancouver: Planning Guide',
    description: 'Planning a 3 or 4 bedroom house move in Vancouver? How to size the crew and truck, protect stairs and door frames, pack, park and check insurance.',
    keywords: [
      "moving a 3 bedroom house",
      "moving a 4 bedroom house",
      "3 bedroom house moving Vancouver",
      "4 bedroom house movers Vancouver",
      "large house movers Vancouver",
      "full house moving checklist",
      "preparing for a large house move",
      "moving a house with a garage",
      "questions to ask movers about insurance",
    ],
    takeaways: [
      "For homes bigger than a 2-bedroom, we recommend 3 movers and our larger truck; the final plan depends on what is moving and the access at both homes.",
      "Bedrooms are a poor measure of a house: the garage, basement, shed and patio often hold as much as the bedrooms.",
      "Protect the house, not just the furniture: door frames, stairs, railings and walls are the main damage risks on a house move.",
      "Full packing makes a house move smoother: loose, unpacked small items are a common cause of delays.",
      "Before you book any mover, ask if they are insured and what exactly their insurance covers if something is damaged.",
    ],
    short: 'Moving a 3-4 bedroom house',
    answer: 'Moving a 3- or 4-bedroom house takes more planning than counting bedrooms. The garage, basement, stairs, amount of furniture and where the truck can park all change how many movers you need, what size truck to send and how long the move takes. For homes bigger than a 2-bedroom, we recommend 3 movers and our larger truck; a lightly furnished 3-bedroom can sometimes suit 2. Start by walking through every room, including storage spaces, and listing or photographing the furniture before you choose a crew.',
    hero: { src: '/guides/house-move-truck-at-house.jpg', alt: 'The Stonegate moving truck parked outside a two-storey house, a mover carrying boxes down the front path to the ramp', pos: 'center 58%' },
    published: '2026-11-20',
    updated: '2026-11-20',
    reviewed: '2026-11-20',
    body: [
      { type: 'p', text: 'House moves are our specialty, and the larger the house, the more the planning matters. This guide is what we tell homeowners before a 3- or 4-bedroom move: what to count, what to protect, how we plan the crew and truck, and what to ask any moving company before you book.' },

      { type: 'h2', id: 'bedrooms-mislead', text: 'Why bedroom count is a poor measure of a house' },
      { type: 'p', text: '"3 bedrooms" tells us how many beds you sleep in, not how much is moving. Two houses with the same number of bedrooms can be completely different jobs.' },
      { type: 'table', head: ['', 'House A: 3 bedrooms', 'House B: 3 bedrooms'], rows: [
        ['Layout', 'Rancher, everything on one floor', 'Two storeys plus a basement'],
        ['Garage', 'Parking only', 'Full: tools, shelving, bikes, a second fridge'],
        ['Outside', 'Small patio set', 'Shed, patio furniture, BBQ, planters'],
        ['Stairs', 'None', 'Inside stairs to every bedroom and the basement'],
        ['Truck', 'In the driveway, 10 m from the door', 'On the street, down a slope'],
      ], caption: 'An illustration, not two real jobs: the same bedroom count can mean very different moves.' },
      { type: 'p', text: 'House B may hold significantly more than House A, and every item in it travels further and up or down more stairs. That is why we ask about the whole property, not just the bedrooms, and why your quote depends on the list you send.' },

      { type: 'h2', id: 'forgotten', text: 'The things people forget to mention' },
      { type: 'p', text: 'In a house, the spaces outside the living area fill up quietly over the years. These are the ones that change the plan on moving day when nobody mentioned them:' },
      { type: 'list', items: [
        '**The garage.** Tool chests, shelving units, bikes, a second fridge or chest freezer, sports gear, paint and leftover building material.',
        '**The basement and crawl space.** Storage bins, old furniture, holiday decorations and a lot of things people forgot they owned.',
        '**The shed and yard.** Lawn mower, patio furniture, planters, garden tools and the BBQ.',
        '**Exercise equipment.** Treadmills, bikes and weight racks are heavy, awkward and often need taking apart.',
        '**Shelving and wall units.** Garage and pantry shelving usually has to be emptied and taken down.',
        '**Rooms that are "nearly packed".** Half-packed rooms with open bins and loose items take longer than a room that has not been started, because everything has to be finished on the day.',
      ] },
      { type: 'callout', tone: 'tip', title: 'Walk the property with your phone', text: 'Before you ask for a quote, walk through every room, the garage, the basement and the yard, and take a photo of each. It takes ten minutes and it is the best way to make sure nothing is missing from the list.' },

      { type: 'h2', id: 'inventory', text: 'A room-by-room checklist for a full-house move' },
      { type: 'p', text: 'Use this to build the list you send to your mover. Large and heavy pieces matter most; boxes can be a rough count.' },
      { type: 'checklist', items: [
        '**Living room:** sofas and sectionals, armchairs, coffee and side tables, TV and stand, bookcases, rugs, lamps.',
        '**Dining room:** table and leaves, chairs, buffet or hutch, glass-front cabinets.',
        '**Kitchen:** fridge, freezer, small appliances, dishes, pantry. Usually the most boxes of any room.',
        '**Primary bedroom:** bed frame and mattress size, dressers, nightstands, wardrobe, mirror.',
        '**Other bedrooms:** beds, desks, dressers, cribs and kids\' furniture.',
        '**Office:** desk, office chair, filing cabinet, computer and monitors.',
        '**Bathrooms and linen closets:** usually boxes only.',
        '**Laundry:** washer and dryer, if they are moving with you.',
        '**Basement:** furniture, storage bins, a second TV area or spare bed.',
        '**Garage, shed and yard:** tools, shelving, bikes, mower, patio set, BBQ, planters.',
        '**Anything special:** piano, safe, aquarium, large mirrors or art. Some of these need [specialty moving](/specialty-moving).',
      ] },

      { type: 'h2', id: 'protect-the-house', text: 'Protect the house, not just the furniture' },
      { type: 'p', text: 'Everyone thinks about wrapping the sofa. In our experience, on a house move an equally important risk is to the house itself: the door frames, the stairs, the railings and the walls along the path from each room to the truck. A dresser that is perfectly wrapped can still take a corner off a door frame or scrape a stairwell wall if the crew misjudges the turn.' },
      { type: 'list', items: [
        '**Door frames.** Every large piece passes through several of them, at both homes. The front door and the narrow inside doors to bedrooms and bathrooms are where most knocks happen.',
        '**Stairs.** The tightest point of most houses: a turn at a landing, a low ceiling over the steps, a railing in the way. Furniture coming down the stairs is heavy at the bottom and hard to see past at the top.',
        '**Railings and banisters.** Easy to lean a heavy piece against without noticing.',
        '**Walls along the path.** Especially in hallways and on stair walls, where there is no room to swing a long piece.',
        '**Floors.** Hardwood near the entrance takes every trip, in wet shoes when it rains.',
      ] },
      { type: 'image', src: '/moving/protect-wrapped-furniture.png', alt: 'A Stonegate mover wrapping a tall piece of furniture in a moving blanket and plastic wrap in the hallway of a house', caption: 'Wrapping a tall piece in the hallway, before it goes through the front door. The furniture is protected; the door frames and walls along the way need the same attention.', portrait: true },
      { type: 'callout', tone: 'crew', title: 'Why experience matters on stairs', text: 'Carrying a dresser down a turning staircase without touching the wall is a skill, not strength. Experienced movers measure the turn before they lift, decide which end goes first, take legs and doors off when a piece will not clear, and communicate on every step. That is what keeps the walls and the stairs of your house undamaged, and it is the main reason to hire an experienced crew rather than the cheapest pair of hands.' },
      { type: 'p', text: 'You can help: take down pictures and mirrors along the stairs and hallways, clear the path to the front door, and tell us about any tight turns, low ceilings or fresh paint before moving day.' },

      { type: 'h2', id: 'how-we-plan', text: 'How we plan a large house move before moving day' },
      { type: 'p', text: 'Before we send a truck to a 3- or 4-bedroom house, we go through the same five questions with you, by phone or from your list and photos.' },
      { type: 'list', ordered: true, items: [
        '**What is moving?** The furniture room by room, roughly how many boxes, the garage, basement, shed and yard, and anything oversized or that has to be taken apart.',
        '**What is the access like at both homes?** Stairs and tight turns inside the house, steps to the front door, the driveway or street, and how far the truck can park from the door.',
        '**Which truck?** Whether the load fits our 16 ft truck or needs the 26 ft, aiming for everything in one trip.',
        '**Which crew?** How much of the work can happen at once. On a big house with room to work, a third mover keeps wrapping and loading going while two carry; on one narrow staircase, the extra hands help less.',
        '**What will it cost?** The hourly rate for the crew, the travel fee for the drive to you and back, and whether packing is part of the job, all told to you before you book.',
      ] },
      { type: 'p', text: 'The more of this you can tell us up front, the closer the plan is to the real moving day. A missing garage or a staircase we did not know about is a common reason a plan changes on the day.' },

      { type: 'h2', id: 'crew-truck', text: 'How we decide crew and truck size for a house' },
      { type: 'p', text: 'For homes bigger than a 2-bedroom, we recommend **3 movers and our 26 ft truck**: 3- and 4-bedroom houses, larger townhouses and most homes with a full garage. It is a starting point, not a rule. A lightly furnished 3-bedroom on one floor can suit 2 movers, and the final plan comes from your list and the access at both homes.' },
      { type: 'list', items: [
        '**3 movers keep the move going.** Two people carry each heavy piece while the third wraps, takes furniture apart or builds the load inside the truck. With 2 movers, every heavy piece stops everything else.',
        '**Aim for one trip.** A 26 ft truck holds roughly twice our 16 ft, which is why we choose it for bigger homes. Whether everything fits in one load depends on your inventory, so a complete list matters: a second trip adds two more drives between homes to your bill.',
        '**A third mover can lower the total cost.** At $170/hr for 3 movers against $130/hr for 2, the bigger crew is cheaper when it finishes about a quarter faster. Whether it does depends on how much work can happen at once: carrying, wrapping, taking apart and loading. The full maths is in [2 vs. 3 movers](/guides/2-vs-3-movers).',
        '**Stairs are the exception to "more is faster".** On one narrow staircase only one piece moves at a time, so the third mover works elsewhere: wrapping, taking apart, loading. Tell us about the stairs and we plan around them.',
      ] },
      { type: 'image', src: '/team-with-truck.jpg', alt: 'Three Stonegate movers standing in front of the moving truck', caption: 'A crew of 3: what we recommend for any home bigger than a 2-bedroom.' },
      { type: 'p', text: 'As a planning range, with 3 movers a 3- or 4-bedroom house usually takes from about 6 hours to a full day, depending on access and how much is packed. It is a range to plan around, not a promise: your estimate comes from your own list. See [how long it takes to move a house](/guides/how-long-does-it-take-to-move-a-house) for what changes it, and [what size moving truck you need](/guides/what-size-moving-truck-do-i-need) for what a 26 ft truck holds.' },

      { type: 'h2', id: 'packing', text: 'Why full packing makes a house move smoother' },
      { type: 'p', text: 'The furniture is rarely what makes a house move messy. It is the small things: the kitchen drawers, the bathroom cabinets, the garage shelves, the toys, the last box of cables. A house has years of them, spread across every room and every storage space. When they are not packed, the crew stops carrying to deal with loose items, and the move slows down and gets disorganised at both ends.' },
      { type: 'quote', text: 'In a house, it is usually the small things that make the mess, not the furniture.' },
      { type: 'image', src: '/guides/house-wrapped-sofas-living-room.jpg', alt: 'Sofas and armchairs wrapped in moving blankets and green stretch wrap in the living room of a house, ready to be loaded', caption: 'Sofas wrapped in blankets and stretch wrap in the living room, ready to go out to the truck. The furniture is the easy part; the shelves, cabinets and side tables full of small things are what take the time.', portrait: true },
      { type: 'p', text: 'If you want a smooth house move, book **full packing**: we box every room, wrap the fragile things and label each box with its room before the truck is loaded, then put everything where it belongs at the new home. If you would rather pack most of it yourself, partial packing of just the kitchen and fragile items still takes the hardest part off your list. Packing runs at the same hourly rate as the move, with boxes and materials charged for what we use. See [packing services](/packing-services).' },

      { type: 'h2', id: 'access', text: 'What makes a house move in Metro Vancouver harder' },
      { type: 'list', items: [
        '**Where the truck parks.** A driveway at the front door is ideal. A long or steep driveway, a back lane or a street lined with parked cars means a longer carry for every item, at both homes.',
        '**Steep streets and driveways.** Common on the North Shore and in parts of Burnaby and Coquitlam, and harder on everyone carrying heavy pieces. West Vancouver also restricts vehicles over 11,800 kg gross weight from driving downhill on many hillside streets; our trucks are under that limit, but heavier trucks have to plan their route. See our notes for [West Vancouver](/locations/west-vancouver).',
        '**Street parking permits.** In the City of Vancouver, metered or restricted street space can be reserved with a temporary street occupancy permit. In [Belcarra](/locations/belcarra), the Village\'s parking bylaw means a vehicle without a resident decal or guest permit can be ticketed, so ask the Village office for a guest permit for the truck.',
        '**Basement suites and separate entrances.** Two or three entrances mean planning which door each room goes out of.',
        '**Long carries.** Townhouse complexes and houses set back from the road can mean a long walk from the truck for every piece.',
        '**Rain.** More wrapping, more floor protection and more care on wet steps and ramps.',
      ] },
      { type: 'p', text: 'Where the truck parks also changes how long the move takes, not just whether it is allowed. Every item is a round trip between the door and the truck, at both homes, so a truck parked 10 metres further away makes every one of those trips longer. See [how long it takes to move a house](/guides/how-long-does-it-take-to-move-a-house) for how much it adds. Every city page in our [service areas](/locations) lists the local parking rules, permits and drive times we know from working there.' },

      { type: 'h2', id: 'insurance', text: 'Ask your mover about insurance before you book' },
      { type: 'p', text: 'On a house move, a lot of heavy furniture passes through your door frames and up and down your stairs. Before you book any moving company, ask:' },
      { type: 'checklist', items: [
        '**Are you insured?** A real moving company can tell you which insurance it carries, and can show you a certificate of insurance.',
        '**What exactly does it cover?** Damage to your home (walls, floors, stairs, door frames) and damage to your belongings are often covered differently, or not at all. Ask which ones are covered.',
        '**What happens if something is damaged?** Who you call, how it is reported and how long it takes to resolve.',
        '**Are your workers covered?** In BC, ask whether the company is registered with WorkSafeBC. You can also check a company yourself with a WorkSafeBC clearance letter.',
      ] },
      { type: 'p', text: 'Get the answers before moving day, not after something happens, and ask what the policy excludes as well as what it covers. Our own answer: we carry commercial general liability (CGL) insurance for damage to property, and can tell you what it covers before you book. Stonegate Moving Solutions is registered and in good standing with WorkSafeBC.' },

      { type: 'h2', id: 'our-moves', text: 'Real 3- and 4-bedroom moves: the crews we sent this fall' },
      { type: 'p', text: 'From our own job calendar: every move of 3 bedrooms or more where the home size and the crew are on record. It is a small sample, and we do not yet record hours or truck size per job, so we show only what was recorded rather than estimate the rest.' },
      { type: 'table', head: ['When', 'Move', 'Home', 'Crew'], rows: MOVE_LOG.filter(m => m.bedrooms >= 3).map(m => [
        monthYear(m.date),
        m.to ? `${m.from} to ${m.to}` : `From ${m.from}`,
        homeSize(m.bedrooms, m.bedroomsPlus) + (m.access ? ` (${m.access.join(' to ')})` : ''),
        `${m.crew} movers`,
      ]), caption: 'Cities only, never addresses. The full log, with smaller homes, is in our 2 vs. 3 movers guide.' },
      { type: 'p', text: 'Four of the five went with 3 or 4 movers. Two of them, a 4+ bedroom home in Maple Ridge and a 3-bedroom in Surrey, went with a crew of 4: on a large, full home a fourth mover keeps carrying, wrapping and loading going at the same time. The Richmond move went with 2, which shows that bedrooms are only a starting point: a lighter 3-bedroom can suit 2 movers, while a full home with a garage needs 3 or more. That is why we ask for your list.' },

      { type: 'h2', id: 'prepare', text: 'How to prepare your house before the movers arrive' },
      { type: 'h3', text: 'Two to four weeks before' },
      { type: 'checklist', items: [
        'Send your mover a complete list, room by room, including the garage, basement, shed and yard.',
        'Decide on full packing, partial packing or packing yourself, and book it with the move.',
        'Sell, donate or throw out what you are not taking. Every item left behind is time and money saved.',
        'Check parking at both homes: driveway, street, lane, and whether you need a permit.',
      ] },
      { type: 'h3', text: 'The week before' },
      { type: 'checklist', items: [
        'Finish packing every room you are packing yourself, and label each box with its room.',
        'Empty dressers and desks of anything loose, heavy or breakable.',
        'Take down pictures, mirrors and shelves along the stairs and hallways.',
        'Disconnect and drain the washer, and defrost and dry the fridge and freezer.',
      ] },
      { type: 'h3', text: 'The day before and the morning of' },
      { type: 'checklist', items: [
        'Move your cars out of the driveway and the space in front of the house, at both homes.',
        'Clear the path from every room to the front door.',
        'Keep a bag with documents, medication, chargers and keys with you, not in the truck.',
        'Keep kids and pets away from the stairs and the doorways while the crew is carrying.',
        'Walk the house with the crew lead at the start: what goes, what stays, and anything fragile.',
      ] },
      { type: 'callout', tone: 'tip', title: 'Planning a 3- or 4-bedroom house move?', text: 'Send us your moving date, both addresses and a list or photos of your furniture, including the garage, basement and storage areas. We will tell you which crew and truck fit your home and plan the move with you. [Request your moving estimate](/order).' },
    ],
    faqs: [
      { q: 'How many movers do I need for a 3-bedroom house?', a: 'We recommend 3 movers and our 26 ft truck for homes bigger than a 2-bedroom. A lightly furnished 3-bedroom can sometimes suit 2, so send us your list and we will tell you which fits.' },
      { q: 'How many movers do I need for a 4-bedroom house?', a: 'We recommend 3 movers and our 26 ft truck. A 4-bedroom with a full garage and stairs is often a full day, and the third mover keeps wrapping, taking apart and loading going while two carry.' },
      { q: 'How long does it take to move a 3- or 4-bedroom house?', a: 'As a planning range, with 3 movers, from about 6 hours to a full day. A house with a driveway and everything packed is at the low end; stairs, a full garage, a basement and a long carry push it towards a full day.' },
      { q: 'Should I pay for packing on a house move?', a: 'If you want the move to go smoothly, full packing is worth it. Loose, unpacked small items are a common cause of delays on house moves. Packing runs at the same hourly rate as the move, with materials charged for what we use.' },
      { q: 'What should I ask a moving company about insurance?', a: 'Ask whether they are insured, what exactly it covers (damage to your home, your belongings, or both), what happens if something is damaged, and whether they are registered with WorkSafeBC. Stonegate carries commercial general liability (CGL) insurance for damage to property.' },
      { q: 'What do people forget to tell movers about a house?', a: 'The garage, the basement, the shed and the yard. Tool chests, shelving, a second fridge, exercise equipment and patio furniture are the most common surprises on moving day.' },
    ],
    sources: [
      { label: 'City of Vancouver: Temporary street occupancy permits', href: 'https://vancouver.ca/streets-transportation/reserve-metered-spaces.aspx' },
      { label: 'District of West Vancouver: Restricted downhill routes for heavy vehicles', href: 'https://www.westvancouver.ca/sites/default/files/media/documents/200326-HeavyVehicleRoutes-cropped.pdf' },
      { label: 'Village of Belcarra: Parking Regulations Bylaw No. 518 reminder', href: 'https://belcarra.ca/assets/media/2023/06/2023-06-26-REMINDER-Parking-Regulations-Bylaw-No-518-2018.pdf' },
      { label: 'Stonegate Moving Solutions: Moving rates', href: 'https://www.stonegatemoving.com/pricing/moving' },
    ],
    related: [
      { href: '/residential-moving', label: 'House Moving', text: 'House and townhouse moves with a crew of 3.' },
      { href: '/packing-services', label: 'Packing Services', text: 'Full or partial packing, at the moving rate.' },
      { href: '/guides/2-vs-3-movers', label: '2 vs. 3 Movers', text: 'Why a third mover usually costs less on a house.' },
      { href: '/guides/how-long-does-it-take-to-move-a-house', label: 'How Long Does a Move Take?', text: 'Average times by home size.' },
    ],
  },
  {
    slug: 'cheap-movers-vancouver',
    title: 'Cheap Movers in Vancouver: 7 Hidden Risks and What to Check Before Booking',
    metaTitle: 'Cheap Movers in Vancouver: 7 Hidden Risks Before Booking',
    description: "Are cheap movers worth it? What the lowest hourly rate can leave out, from surprise fees to who pays for damage, and what actually matters when you choose a mover.",
    keywords: [
      "cheap movers Vancouver",
      "are cheap movers worth it",
      "risks of hiring cheap movers",
      "affordable movers Vancouver",
      "what to check before hiring movers",
      "hidden moving fees",
      "what if movers damage my furniture",
      "are movers insured",
      "how to avoid moving scams Canada",
      "how to save money on movers",
    ],
    takeaways: [
      "An affordable mover can do excellent work. The risk is choosing on the hourly rate alone, without checking the total cost, the protection, the crew and the terms.",
      "A lower rate is not a lower bill: $90/hr for 6 hours is $540, more than $130/hr for 4 hours ($520).",
      "In a 2026 survey of 500 recent movers in Canada and the US, 45.2% had at least one problem and 20.6% were charged fees they had not been told about.",
      "A good moving company pays for damage its crew causes. Ask what happens if something breaks, before you book, not after.",
      "You have every right to see proof of insurance before your move. A real company sends it without hesitation.",
    ],
    short: 'Cheap movers: what to check',
    answer: "Cheap movers are not automatically a bad choice: an affordable company can provide excellent service. The risk comes from choosing a mover on the lowest advertised hourly rate alone, without looking at the total cost, who pays if something breaks, and who is actually coming to your home. The seven things a low rate can hide are extra fees, no one standing behind the damage, an inexperienced crew, missing equipment, slower work that costs more in the end, unreliable service, and strangers in your home with no business behind them. What actually matters: a written price with every fee, a clear answer to what happens if something is damaged, and recent reviews from real customers.",
    hero: { src: '/about/photo-5.jpg', alt: 'A Stonegate mover arranging wrapped furniture inside the moving truck', pos: 'center 60%' },
    published: '2026-11-19',
    updated: '2026-11-19',
    reviewed: '2026-11-19',
    body: [
      { type: 'h2', id: 'what-the-numbers-say', text: 'Why the lowest rate is tempting, and what recent movers report' },
      { type: 'p', text: "Moving is expensive, and the hourly rate is the easiest number to compare. When one company says $90 an hour and another says $130, the choice looks obvious. But the rate is only one part of what you pay, and it tells you nothing about what happens if the move runs long or something breaks." },
      { type: 'table', head: ['What recent movers reported', 'Share'], rows: [
        ['At least one problem during their most recent move', '45.2%'],
        ['Fees added that were not disclosed upfront', '20.6%'],
        ['Final price significantly higher than the quote', '19.6%'],
        ['Company hard to reach after booking', '12.4%'],
        ['Belongings damaged, and the company denied responsibility', '9.0%'],
      ], caption: '2026 Consumer Moving Scams Survey by North American Van Lines: 500 people in Canada and the US who moved in the past two years. It was run by a moving company, so read it as a signal rather than an exact rate.' },
      { type: 'p', text: "A separate 2026 survey by This Old House, of 1,000 people who used a moving service in the past two years, found that **9% had belongings damaged and 8% had items lost or missing**. That is roughly 1 move in 11 with something broken. Neither survey splits its results by price. But the most common complaints, fees nobody mentioned and a bill that grows on moving day, are exactly what a quote built around a low hourly rate can leave out. In the North American survey, an unusually low quote was the warning sign people worried about most." },
      { type: 'quote', text: 'The hourly rate is the easiest number to compare, and the least useful one on its own.' },

      { type: 'h2', id: 'hidden-fees', text: '1. Hidden fees: a quote that grows on moving day' },
      { type: 'p', text: "A low hourly rate is sometimes a low rate for only part of the job. The rest comes back as fees, and you often find out about them once your things are already on the truck." },
      { type: 'list', items: [
        "**Travel charges.** Some movers charge a fixed travel fee, some bill the drive at the hourly rate, some do both. Ask how the drive to you and back is charged, and whether the amount is fixed before moving day.",
        "**Minimum hours.** A 2 or 3-hour minimum is normal. What matters is that you know it upfront, and whether travel counts toward it.",
        "**Stairs and long carries.** Walk-ups, long hallways and a truck parked far from the door slow every trip. Some movers add a charge per flight or per distance on the day.",
        "**Additional labour.** A quote for 2 movers can become 3 when the crew arrives and decides the job is bigger than described, at the higher rate.",
        "**Surcharges.** Fuel, blankets per piece, stretch wrap per roll, mattress bags, heavy items, reassembly, weekend or evening rates. Each is small. Together they can be more than the difference in hourly rate.",
      ] },
      { type: 'p', text: "The Competition Bureau of Canada warns about rogue movers who advertise low prices with promises like no surprise fees or everything included, then arrive with a different contract full of extra charges, and in the worst cases hold belongings until the customer pays more. That is rare. But it almost always starts the same way: a quote given over the phone, with nothing in writing." },
      { type: 'callout', tone: 'tip', title: 'One question that exposes hidden fees', text: "Ask every mover: if my move takes 5 hours, what is the total, with tax? Ask for the rate, the minimum, the travel charge and every possible extra in writing, and which of them could change on moving day." },

      { type: 'h2', id: 'damage', text: '2. Damage: who pays if something breaks' },
      { type: 'p', text: "Even careful crews have bad days. A table leg catches a door frame, a box slips on the stairs. What separates a good mover from a risky one is not whether accidents can happen, it is what happens next." },
      { type: 'p', text: "**A good moving company owns its mistakes and pays for damage its crew causes.** It has insurance, a business name and a reputation to protect, so it has every reason to make things right. A crew with no business behind it has none of that. If they scratch your floor or break your TV, you may be left with a phone number that no longer answers." },
      { type: 'p', text: "That does not mean cheap movers are uninsured, or that expensive ones always are. It means you should know before moving day, and two simple questions are enough:" },
      { type: 'list', items: [
        "**What happens if something gets damaged?** Listen to the answer. A good company tells you plainly how it handles it. Hesitation, or a promise that nothing ever breaks, tells you something too.",
        "**Can I see your proof of insurance?** It is your right as a customer to ask before the move, and a real company will send it without making it awkward.",
      ] },
      { type: 'p', text: "Report any damage the same day, with photos, while the crew is still there or right after. It makes everything faster and fairer for both sides. If you live in a condo, the building counts too: many stratas hold the owner responsible for damage to hallways and elevators caused by their movers. Our [condo moving checklist](/guides/vancouver-condo-moving-checklist) covers elevator bookings and deposits." },
      { type: 'callout', tone: 'crew', title: 'If something gets damaged on a Stonegate move', text: "We carry Commercial General Liability (CGL) insurance for damage to property, and we are happy to show proof of it before your move. If our crew damages something, tell us right away and we will make it right with you. If you are moving art, antiques or anything especially valuable, mention it when you book so we can plan how it is wrapped and carried." },

      { type: 'h2', id: 'crew-experience', text: '3. Crew experience: carrying is a skill' },
      { type: 'p', text: "Anyone can lift a box. Moving a whole home without damaging the furniture, the walls or themselves is a learned skill. When a price is far below everyone else's, it is often because the crew is casual help hired for the day, sometimes meeting each other for the first time at your door." },
      { type: 'list', items: [
        "**Taking furniture apart.** Bed frames, tables, wardrobes and sectionals often have to come apart to get through a door. An experienced mover knows the fittings, bags and labels the hardware, and puts it back together square. An inexperienced one forces it or strips the screws.",
        "**Wrapping.** Every piece needs a blanket and stretch wrap, and wood surfaces, glass and corners need it most. Rushing this step is the most common cause of scratches.",
        "**Carrying technique.** Turning a sofa on its end through a door, taking a dresser down a narrow staircase, getting a fridge onto a dolly: each has a right way, and the wrong way damages walls, floors and backs.",
        "**Loading the truck.** A load built in tight tiers, heavy pieces at the bottom and each section strapped, does not move on the road. A load thrown in does, and that is how furniture arrives damaged without anyone dropping it.",
      ] },
      { type: 'image', src: '/crew-wrapping-furniture.jpg', alt: 'A Stonegate mover inside the truck beside mattresses in plastic and a sofa under a moving blanket', caption: 'Everything wrapped before it goes in: mattresses in plastic along the wall, the sofa under a moving blanket.', portrait: true },

      { type: 'h2', id: 'equipment', text: '4. Equipment: the truck and tools decide what arrives safely' },
      { type: 'p', text: "A very low quote can mean a minimal setup: a cargo van or a pickup, a handful of blankets, no straps. The right equipment is not a luxury. It is what protects the furniture, the floors and the people carrying them." },
      { type: 'table', head: ['Equipment', 'What it prevents'], rows: [
        ['Moving blankets and stretch wrap', 'Scratches, dents and torn upholstery'],
        ['Dollies and hand trucks', 'Dragged furniture, dropped appliances and injured movers'],
        ['Straps and tie-down points in the truck', 'The load shifting on hills, turns and speed bumps'],
        ['Floor and door protection', 'Scuffed hardwood and dented door frames'],
        ['Tools for taking furniture apart', 'Forcing pieces through doors they do not fit'],
        ['A box truck sized for the home', 'Overloading, or a second trip on your bill'],
      ] },
      { type: 'p', text: "A truck that is too small is a hidden cost of its own: every extra trip puts the drive between your homes on the clock again. See [what size moving truck you need](/guides/what-size-moving-truck-do-i-need) for what a 16 ft truck really holds." },

      { type: 'h2', id: 'actual-cost', text: '5. The actual cost vs the hourly rate' },
      { type: 'p', text: "Hourly movers charge for time, so how fast the crew works matters as much as the rate. A crew with less experience or less equipment can take longer on the same job, and a lower rate on more hours can cost more in the end." },
      { type: 'table', head: ['Same moving job', 'Lower hourly rate', 'Higher hourly rate'], rows: [
        ['Hourly rate', '$90', '$130'],
        ['Total duration', '6 hours', '4 hours'],
        ['Labour and truck cost', '$540', '$520'],
      ], caption: 'Illustrative comparison. Hypothetical example, excluding travel fees, tax and other charges. It does not imply cheaper movers are generally slower.' },
      { type: 'p', text: "You can work out the break-even for any two quotes by dividing the higher rate by the lower one. Here, $130 ÷ $90 is about 1.44: the $90 crew costs more as soon as it takes 44% longer. On a 4-hour move, that is about 1 hour 45 minutes extra." },
      { type: 'p', text: "Then add what the rate leaves out. A charge for stairs, $5 a blanket across 20 pieces of furniture and a fuel surcharge can turn the cheaper quote into the more expensive one before the first box moves. The same arithmetic decides [whether 2 or 3 movers cost less](/guides/2-vs-3-movers)." },

      { type: 'h2', id: 'reliability', text: '6. Reliability: will they show up, and answer afterwards?' },
      { type: 'p', text: "A mover who does not show up costs more than any hourly rate: a lost elevator booking, a missed key handover, a day off work for nothing. If a one-person operation gets a better-paying job, loses a helper or breaks down, yours is the move that gets dropped." },
      { type: 'list', items: [
        "**The price in writing.** A real business sends a written quote with its name on it. Consumer Protection BC warns about movers who will only agree on terms over the phone.",
        "**Someone who picks up.** Before the move, on the day, and afterwards if something needs fixing. In the North American survey, 12.4% of people found their mover hard to reach after booking.",
        "**Real reviews.** Read a few recent [customer reviews](/reviews), not just the star rating. They tell you more about a mover than any promise: whether the crew was on time, careful, and charged what was quoted.",
        "**No big deposit.** Be careful with anyone who wants a large deposit or the full amount upfront.",
      ] },

      { type: 'h2', id: 'your-home', text: '7. Who you are letting into your home' },
      { type: 'p', text: "This is the risk people think about least. For a day, people you have never met walk through every room, open every closet, carry your documents and valuables, and learn your new address. With a proper company, the crew works for a business that answers for them. With a crew found through a classified ad, you may not know their last names." },
      { type: 'p', text: "A good company treats that trust as the job itself. It hires people it would send into its own family's home, and it stands behind them. It also covers them: if a mover gets hurt carrying your sofa down the stairs, a registered company's workers' coverage takes care of it. With a cash crew, WorkSafeBC says the person who hired them may be treated as their employer, which is not a conversation you want to have after moving day." },
      { type: 'p', text: "You do not need to interview anyone. Just make sure there is a real business behind the people at your door, and keep passports, jewellery, cash, medication and important papers with you rather than on the truck, whoever you hire." },
      { type: 'quote', text: 'Not everything is about the price. It is about who you trust with your home for a day.' },

      { type: 'h2', id: 'what-a-proper-company-pays-for', text: 'What a properly run moving company pays for' },
      { type: 'p', text: "Good movers do not have to be expensive, and an affordable company can do excellent work. But a properly run company carries costs a cash crew does not, and they sit inside the rate. Knowing what they are makes it easier to see what a quote far below everyone else's might be missing." },
      { type: 'list', items: [
        "**Taking care of the crew.** Moving is physical work. A proper company pays WorkSafeBC premiums so a mover hurt on the job is looked after, and pays its people fairly so good ones stay.",
        "**Liability insurance.** A yearly cost the company carries whether it does one move that month or fifty.",
        "**Quiet days.** Trucks, insurance and phones cost the same on a slow Tuesday in February as at the end of June, and keeping a reliable crew means paying them through the slow weeks too.",
        "**Hiring and training.** Finding people you can send into a customer's home, and teaching them to wrap, carry and load properly, takes time and money before they bill a single hour.",
        "**Equipment.** Blankets wear out, dollies and straps break, trucks need maintenance. Replacing them is part of every move.",
      ] },
      { type: 'p', text: "A cheap quote is not always a scam, and an expensive one is not always good. But when a price is far below every other quote, one of these costs is usually missing, and it tends to be the one that protects you." },

      { type: 'h2', id: 'choose-safely', text: 'How to choose affordable movers safely' },
      { type: 'p', text: "You can keep a move affordable without taking on these risks. A few minutes of checking before you book, then cut the hours, not the protection." },
      { type: 'h3', text: 'Before you book' },
      { type: 'checklist', items: [
        'Get the price in writing and compare totals, not hourly rates.',
        'Ask what happens if something gets damaged, and ask for proof of insurance if you want to see it.',
        'Read a few recent reviews from real customers.',
        'Make sure there is a real business behind the crew, and skip anyone asking for a big deposit.',
      ] },
      { type: 'h3', text: 'To spend less on moving day' },
      { type: 'checklist', items: [
        'Pack and close every box before the crew arrives.',
        'Take apart what you can yourself and bag the hardware.',
        'Book the elevator at both buildings and reserve parking near the entrance.',
        'Pick the right crew size: 2 movers for smaller homes, 3 for bigger ones.',
        'Book early for the end of the month, when good crews fill up first.',
      ] },
      { type: 'callout', tone: 'crew', title: 'How a Stonegate quote works', text: "When you request a quote, we ask about the floors, the elevators and the biggest pieces at both addresses, so the crew and truck fit the move. You get the hourly rate for your crew and a fixed travel fee, worked out from the truck's real drive time from our base to your pickup and back from your drop-off, before you book. Blankets, stretch wrap, dollies, straps and taking furniture apart are included, and you pay once the job is done. Our rates are on the [moving prices page](/pricing/moving)." },
      { type: 'p', text: "Moving within the city? See our [local movers in Vancouver](/locations/vancouver) page, or [residential moving](/residential-moving) for houses and townhouses." },
    ],
    faqs: [
      { q: 'Are cheap movers worth it?', a: "They can be. An affordable company can do excellent work. The risk is choosing on the hourly rate alone: get the total price in writing, ask what happens if something is damaged, and read recent reviews before you book." },
      { q: 'What are the risks of hiring cheap movers?', a: 'The most common are fees added on moving day, nobody standing behind damage, an inexperienced crew or poor equipment, a slower move that costs more overall, and no-shows.' },
      { q: 'What happens if movers damage my furniture?', a: 'A good moving company pays for damage its crew causes. Report it the same day with photos, while the crew is there or right after. Before you book, ask the mover how they handle damage: a clear, confident answer is a good sign.' },
      { q: 'Can I ask a moving company for proof of insurance?', a: 'Yes. It is your right as a customer to ask before your move, and a real moving company will send it without hesitation.' },
      { q: 'How can I spot a moving scam?', a: "A quote far below everyone else's, a quote or contract only by phone, a large deposit, no business address, a recent name change, and pressure to sign on moving day. The Competition Bureau of Canada also warns about movers who hold belongings until the customer pays more." },
      { q: 'How can I save money on movers without the risk?', a: 'Book a real company that stands behind its work, then cut the hours: pack and close every box, take apart furniture yourself, book elevators and parking, and choose the right crew size for your home.' },
    ],
    sources: [
      { label: 'North American Van Lines: 2026 Consumer Moving Scams Survey', href: 'https://www.northamerican.com/moving-resources/tips/moving-scams' },
      { label: 'This Old House: Moving Survey Results', href: 'https://www.thisoldhouse.com/moving/moving-survey' },
      { label: 'Competition Bureau Canada: Dodge the "rogue movers" who take your belongings hostage', href: 'https://www.canada.ca/en/competition-bureau/news/2017/08/the_next_time_youmovedodgetheroguemoverswhotakeyourbelongingshos.html' },
      { label: 'Consumer Protection BC: Avoid shady moving scams', href: 'https://www.consumerprotectionbc.ca/2017/08/planning-big-move-avoid-shady-moving-scams-tips-tricks/' },
      { label: 'WorkSafeBC: Coverage for homeowners', href: 'https://www.worksafebc.com/en/insurance/need-coverage/who-needs-coverage/homeowners' },
    ],
    related: [
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Hourly rates for both crews, the minimum and how the travel fee works.' },
      { href: '/reviews', label: 'Customer Reviews', text: 'What our customers say about their moves.' },
      { href: '/residential-moving', label: 'House Moving', text: 'House, townhouse and apartment moves across Metro Vancouver.' },
      { href: '/locations/vancouver', label: 'Movers in Vancouver', text: 'Local moves within Vancouver and to the rest of Metro Vancouver.' },
    ],
  },
  {
    slug: 'cost-to-move-a-house-vancouver',
    title: 'How Much Does It Cost to Move a House in Vancouver? (2026-2027 Price Guide)',
    metaTitle: 'Cost to Move a House in Vancouver: 2026-2027 Price Guide',
    description: 'Real 2026 Stonegate moving invoices for 1-bedroom condos, 2-bedroom apartments and 3-4-bedroom houses in Metro Vancouver, with the travel fee and 5% GST included.',
    keywords: [
      'cost to move a house in Vancouver',
      'how much do movers cost in Vancouver',
      'moving cost Vancouver 2026',
      'average cost to move a 2 bedroom apartment Vancouver',
      'cost to move a 3 bedroom house Vancouver',
      'Metro Vancouver moving prices',
    ],
    takeaways: [],
    short: 'Cost to move a house',
    answer: 'This article is mainly based on our own experience from 2026 across Metro Vancouver.',
    hero: { src: '/hero.jpg', alt: 'A bright, furnished living room with a grey sofa, rattan pendant lights and plants', pos: 'center 62%' },
    published: '2026-12-01',
    updated: '2026-12-01',
    reviewed: '2026-12-01',
    body: [
      { type: 'p', text: 'Many people avoid hiring professional movers because they are afraid of spending too much money and, even more, are afraid of hidden costs.' },
      { type: 'p', text: 'Most moving companies provide their hourly rates. However, we want to go further than that and share some real numbers we gathered during 2026. This should give people a better understanding of actual moving prices when planning a move in Vancouver in 2026 or 2027.' },
      { type: 'p', text: 'The hourly rate tells you a lot, but not everything. We already have a guide about what is more cost-effective, [2 or 3 movers](/guides/2-vs-3-movers), which shows how you can sometimes save money overall by paying a higher hourly rate.' },
      { type: 'p', text: 'This article is split into three sections:' },
      { type: 'list', ordered: true, items: [
        'Typical moving prices based on real invoices from our customers for 1, 2, 3 and 4-bedroom homes and apartments.',
        "What to ask moving companies to avoid being surprised by the final invoice, and how Stonegate's pricing works.",
        'What is included in these estimates and what types of moves are not covered.',
      ] },

      { type: 'h2', id: 'real-prices', text: '1. Real Moving Prices in 2026 by Stonegate Moving Solutions' },
      { type: 'p', text: "First of all, it is important to mention that we are not describing every company's pricing. We are only providing our own numbers, as every moving company has different operating costs, starting from marketing and insurance and ending with movers' salaries." },
      { type: 'p', text: 'In 2026, many of our invoices were between $700 and $1,500 CAD. We completed different types and sizes of moves. However, this number excludes large commercial and long-distance moves.' },
      { type: 'p', text: 'The prices in this article are based on our own moving experience and customer invoices from 2026. All invoice ranges include the travel fee and 5% GST. These are typical prices our customers paid, not the minimum or maximum cost of moving. Every move is different, and larger homes, additional furniture, stairs, and longer moving times can increase the final price.' },
      { type: 'h3', text: 'Typical Moving Costs in Metro Vancouver' },
      { type: 'table', head: ['Home Size', 'Typical Final Invoice', 'Moving Time'], rows: [
        ['1-bedroom condo or small storage', '600-900', '4-6 hours'],
        ['2-bedroom apartment', '700-1,200', '4-8 hours'],
        ['3-4-bedroom house', '1,200-2,400', '7-11 hours'],
      ] },
      { type: 'p', text: 'All prices are in Canadian dollars and include travel fees and 5% GST. These are our typical invoice ranges, not fixed quotes. Some larger 2-bedroom moves reached $1,600, while some 4-bedroom house moves reached $3,500.' },

      { type: 'h3', text: '1-Bedroom Condos and Small Storage Moves' },
      { type: 'p', text: 'For 1-bedroom condos or small storage moves, our typical invoices were between $600 and $900 CAD, including tax and the travel fee. Most of the time, we used 2 professional movers and a truck.' },
      { type: 'p', text: 'An important note: make sure you book the elevator to help the move go smoothly. Also, ask your moving company what the gap between your pickup and drop-off elevator bookings should be. This can save a lot of time for both you and the movers.' },
      { type: 'p', text: 'Based on our pricing and experience:' },
      { type: 'list', items: [
        '**Hourly rate:** $130 CAD for 2 movers and a truck.',
        '**Average travel fee:** $60 to $120.',
        '**Moving time:** Usually 4 to 6 hours.',
        '**Typical final invoice:** $600 to $900 CAD, including GST and travel.',
      ] },
      { type: 'p', text: 'For example, a 4-hour move at $130 per hour, with a $60 travel fee and 5% GST, comes to $609 CAD.' },
      { type: 'p', text: 'A longer 6-hour move with a $120 travel fee would cost $945 CAD, including GST.' },
      { type: 'p', text: 'This is why the final cost can sometimes be slightly higher than our typical invoice range, especially when elevator access or walking distance adds extra time.' },
      { type: 'image', src: '/guides/house-wrapped-sofas-living-room.jpg', alt: 'Sofas and chairs wrapped in moving blankets and stretch wrap in a bright living room, ready to go', portrait: true },

      { type: 'h3', text: '2-Bedroom Apartments' },
      { type: 'p', text: 'For 2-bedroom apartments, our typical invoices were between $700 and $1,200 CAD, including GST and travel. However, we also had some larger 2-bedroom moves with final invoices reaching $1,600 CAD.' },
      { type: 'mascot', src: '/moving/mascot-couch.png', alt: 'The Stonegate mascot pushing a sofa on a dolly', width: 1774, height: 887 },
      { type: 'p', text: 'A 2-bedroom apartment is a tricky one, as everyone stores a completely different amount of stuff in their home. It can vary from a very small move, close to a 1-bedroom one, to a very large move that can barely fit into a 16 ft truck.' },
      { type: 'p', text: 'Based on our experience, month after month, we made the decision to assess 2-bedroom homes more carefully. Most of the time, we had to send 3 movers and a larger truck (20+ ft) to make sure we could avoid a second trip.' },
      { type: 'p', text: 'Based on our pricing and experience:' },
      { type: 'list', items: [
        '**Hourly rate:** $170 CAD for 3 movers.',
        '**Average travel fee:** $60 to $120.',
        '**Moving time:** Usually 4 to 8 hours.',
        '**Typical final invoice:** $700 to $1,200 CAD, including GST and travel.',
        '**Larger 2-bedroom moves:** Some invoices reached $1,600 CAD.',
      ] },
      { type: 'p', text: 'For example, a 4-hour move with 3 movers at $170 per hour and a $60 travel fee comes to $777 CAD, including GST.' },
      { type: 'p', text: 'However, if the same move takes 8 hours with a $120 travel fee, the final invoice would be $1,554 CAD.' },
      { type: 'p', text: 'This is why we always recommend discussing the amount of furniture, boxes, and access conditions before the moving day. Even two apartments with the same number of bedrooms can have very different final prices.' },
      { type: 'p', text: 'The truck size is selected based on the amount of furniture and other belongings. Our hourly pricing depends on the number of movers, not the size of the truck.' },

      { type: 'h3', text: '3- and 4-Bedroom Houses' },
      { type: 'p', text: 'For 3- and 4-bedroom houses, our typical invoices were much higher. However, with this size of move, things become much more variable and change from one move to another.' },
      { type: 'p', text: 'Our typical invoices were between $1,200 and $2,400 CAD, including GST and travel. However, after looking through our completed jobs, we also found some 4-bedroom house moves with final invoices reaching $3,500 CAD.' },
      { type: 'p', text: 'The mover and truck setup varied, from 3 to 4 movers and from 1 to 2 trucks sent to the site.' },
      { type: 'p', text: 'Stairs, long walks, pianos, and extra-heavy items are routine for us, but not for customers who are moving them. Because of that, people are sometimes surprised by how long it takes to move a whole house.' },
      { type: 'p', text: 'The moving time was usually a full day, from 7 to 11 hours. However, larger moves can take longer, especially when there is a lot of furniture, difficult access, or additional work involved.' },
      { type: 'p', text: 'Our hourly rate for 3 movers is $170 CAD, and for 4 movers it is $220 CAD.' },
      { type: 'p', text: 'For example, a 7-hour move with 3 movers at $170 per hour and a $60 travel fee comes to $1,312.50 CAD, including GST.' },
      { type: 'p', text: 'A larger 11-hour move with 4 movers at $220 per hour and a $120 travel fee would cost $2,667 CAD, including GST, before any additional charges.' },
      { type: 'p', text: 'This is why the final price can vary so much between two houses of the same size.' },
      { type: 'image', src: '/guides/house-move-truck-at-house.jpg', alt: 'The Stonegate moving truck parked outside a two-storey house, the ramp down to the front path', portrait: true },
      { type: 'p', text: 'Most moving companies also have additional fees for piano handling and heavy items weighing more than 200 pounds. The cost can also change depending on the amount of furniture, number of movers, stairs, walking distance, and other moving conditions.' },
      { type: 'p', text: 'For larger houses, we sometimes recommend sending 4 movers and 2 trucks. Even though the hourly rate is higher, having the right number of movers and enough truck space can save time and help avoid a second trip.' },
      { type: 'p', text: 'The key to keeping the moving cost reasonable is having the proper setup, the right number of movers, a great crew lead on site, and the proper tools.' },

      { type: 'h2', id: 'what-to-ask', text: '2. What to Ask Moving Companies to Avoid Being Surprised by the Final Invoice' },
      { type: 'p', text: 'Always ask moving companies about any additional charges.' },
      { type: 'p', text: 'These may include materials, boxes, wrapping, blankets, travel fees, piano handling, stairs, insurance coverage, and other possible charges.' },
      { type: 'p', text: "Some companies have a low hourly rate but charge extra for services or equipment. That's why it is important to understand what is included before booking." },
      { type: 'h3', text: 'Stonegate Moving Solutions Pricing Rules' },
      { type: 'mascot', src: '/moving/mascot-purple.png', alt: 'The Stonegate mascot giving a thumbs up and holding a moving box', width: 1254, height: 1254 },
      { type: 'p', text: 'At Stonegate Moving Solutions, our pricing is simple.' },
      { type: 'p', text: 'Our hourly rate depends on the number of movers assigned to the job. The final cost depends mainly on how many hours the move takes, the moving conditions, and the travel fee.' },
      { type: 'p', text: 'The size of the truck does not determine our hourly rate. We select the truck based on the amount of furniture and belongings that need to be moved.' },
      { type: 'p', text: "We charge an additional $100 to $200 for piano moves, depending on the piano's size and the stairs involved." },
      { type: 'p', text: 'Our travel fee depends on the time it takes us to get from our truck parking location to the pickup address, and from the drop-off address back to our parking location.' },
      { type: 'p', text: 'It is calculated based on our travel time, using a rate of $130 CAD per hour to cover gas and labour costs. The travel fee is provided upfront as part of the quote.' },
      { type: 'p', text: "Other than that, we don't have any hidden fees. Everything is included in our hourly rate, with no additional charges for materials such as furniture wrapping, and no extra gas fees." },
      { type: 'p', text: 'If you need boxes from us, we will include them in the quote at their wholesale price. Our goal is not to make money selling boxes. We want to make the move more comfortable and help customers avoid making an extra trip to the store.' },
      { type: 'p', text: 'An important note: travel fees, piano handling, extra-heavy item handling, and boxes are all quoted upfront.' },
      { type: 'p', text: 'The final cost depends on the total number of hours it takes to complete the move, plus any additional fees provided before moving day and applicable GST.' },

      { type: 'h2', id: 'important-note', text: '3. Important Note About These Prices' },
      { type: 'p', text: 'If you are planning a long-distance move or a full moving service, which includes packing all your belongings and moving everything from one place to another, the time and cost will be different from the numbers provided in this article.' },
      { type: 'p', text: 'This guide mainly covers moving furniture and already packed boxes.' },
      { type: 'p', text: 'Our other articles will cover pricing for full packing and moving services, commercial moves, and long-distance moves.' },
    ],
    related: [
      { href: '/pricing/moving', label: 'Moving Rates', text: 'Both crews, the 3-hour minimum and how the travel fee works.' },
      { href: '/guides/2-vs-3-movers', label: '2 vs. 3 Movers', text: 'When a bigger crew costs less overall.' },
      { href: '/residential-moving', label: 'House Moving', text: 'House and townhouse moves across Metro Vancouver.' },
      { href: '/guides/cheap-movers-vancouver', label: 'Cheap Movers: 7 Hidden Risks', text: 'What a low hourly rate can leave out.' },
    ],
  },
]

export const GUIDE_BY_SLUG = new Map(GUIDES.map(g => [g.slug, g]))
export const PUBLISHED_GUIDES = GUIDES.filter(g => !g.draft)

export function guidePath(g: Guide) {
  return `/guides/${g.slug}`
}

/** Rough reading time from all the text in the guide */
export function readingMinutes(g: Guide) {
  const text = [g.answer, ...g.body.flatMap(b => {
    switch (b.type) {
      case 'list': case 'checklist': return b.items
      case 'table': return b.rows.flat()
      case 'callout': return [b.title, b.text]
      case 'image': return [b.caption ?? '']
      case 'mascot': return []
      default: return [b.text]
    }
  })].join(' ')
  return Math.max(2, Math.round(text.split(/\s+/).length / 220))
}

