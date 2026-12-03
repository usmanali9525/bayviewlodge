// Single source of truth for the resort's facts, rates and units.
// Update prices here each season; every page reads from this file.

export const site = {
  name: 'Bayview Lodge Resort',
  shortName: 'Bayview Lodge',
  legalName: 'Bayview Lodge (2016) Inc.',
  hst: '76597 2492 RT0001',
  rateYear: 2026,
  url: 'https://www.bayviewlodge.ca',
  description:
    'Lakefront cottages, log chalets, RV sites and boat rentals on White Lake, Ontario. About an hour west of Ottawa in the Ottawa Valley.',
  address: {
    street: '467 Bayview Lodge Road',
    locality: 'White Lake',
    region: 'Ontario',
    regionCode: 'ON',
    postalCode: 'K0A 3L0',
    country: 'Canada',
  },
  phone: { display: '613-623-2753', href: 'tel:+16136232753' },
  tollFree: { display: '1-888-262-3993', href: 'tel:+18882623993' },
  email: 'bayviewlodge@campinginontario.ca',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Bayview+Lodge+Resort+467+Bayview+Lodge+Road+White+Lake+Ontario',
  mapsEmbed:
    'https://www.google.com/maps?q=467+Bayview+Lodge+Road,+White+Lake,+ON+K0A+3L0&z=12&output=embed',
  season: { open: 'May', close: 'October 15' },
} as const;

export const nav = [
  { href: '/cottages', label: 'Cottages' },
  { href: '/chalets', label: 'Chalets' },
  { href: '/camping', label: 'RV Camping' },
  { href: '/boat-rentals', label: 'Boats' },
  { href: '/rates', label: 'Rates' },
  { href: '/the-resort', label: 'The Resort' },
  { href: '/white-lake', label: 'White Lake' },
] as const;

// ---------------------------------------------------------------------------
// Accommodation
// ---------------------------------------------------------------------------

export type Unit = {
  id: string;
  name: string;
  bedrooms: 2 | 3;
  sleeps: number;
  beds: string;
  photos: string[]; // keys in src/assets/photos (without .jpg)
  note?: string;
  available?: boolean;
};

const twoBed = '1 queen, 2 single';
const threeBed = '1 queen, 1 double, 2 single';

const cottage = (n: number, bedrooms: 2 | 3, order = ['a', 'b', 'c']): Unit => ({
  id: `cottage-${n}`,
  name: `Cottage ${n}`,
  bedrooms,
  sleeps: bedrooms === 3 ? 6 : 4,
  beds: bedrooms === 3 ? threeBed : twoBed,
  photos: order.map((s) => `cottage-${n}-${s}`),
});

export const cottages: Unit[] = [
  cottage(1, 3),
  cottage(2, 2, ['b', 'a', 'c']),
  cottage(3, 2),
  cottage(4, 2),
  cottage(5, 2),
  cottage(6, 2),
  cottage(7, 2),
  cottage(8, 3),
  cottage(9, 3),
  cottage(10, 2),
  cottage(11, 3),
  cottage(12, 3),
];

export const chalets: Unit[] = [
  {
    id: 'chalet-a',
    name: 'Chalet A',
    bedrooms: 2,
    sleeps: 4,
    beds: threeBed,
    note: 'Two levels: living room, kitchen and washroom upstairs, bedrooms below.',
    photos: ['chalet-a-a', 'chalet-a-b', 'chalet-a-c'],
    available: false,
  },
  {
    id: 'chalet-b',
    name: 'Chalet B',
    bedrooms: 3,
    sleeps: 6,
    beds: threeBed,
    photos: ['chalet-b-c', 'chalet-b-b', 'chalet-b-a'],
    available: false,
  },
  {
    id: 'chalet-c',
    name: 'Chalet C',
    bedrooms: 3,
    sleeps: 6,
    beds: threeBed,
    photos: ['chalet-c-d', 'chalet-c-b', 'chalet-c-c', 'chalet-c-a'],
  },
  {
    id: 'chalet-d',
    name: 'Chalet D',
    bedrooms: 2,
    sleeps: 4,
    beds: twoBed,
    note: 'Two levels: living room, kitchen and washroom upstairs, bedrooms below.',
    photos: ['chalet-d-a', 'chalet-d-b'],
  },
];

export const cottageFeatures = [
  'Full kitchen: stove, oven, microwave and refrigerator',
  'Dishes, cookware and hot and cold running water',
  'Full bathroom',
  'Air conditioning, and heat for spring and fall',
  'Picnic table on the deck',
  'Propane barbecue, propane included',
  'Private fire pit',
];

export const bedding =
  'Mattresses have fitted covers, and pillows come with pillowcases. Please bring your own bed linen, towels and tea towels. We are unable to supply bedding.';

export const stayTimes = { checkIn: '4:00 p.m.', checkOut: '11:00 a.m.' };

// ---------------------------------------------------------------------------
// Rates (CAD, taxes extra)
// ---------------------------------------------------------------------------

export const cottageRates = {
  peak: {
    label: 'Peak season',
    dates: 'June 19 to September 7',
    rows: [
      { unit: '2-bedroom cottage or chalet', guests: 'Up to 4', night: 330, week: 1500 },
      { unit: '3-bedroom cottage or chalet', guests: 'Up to 6', night: 370, week: 1720 },
    ],
    rule: 'Weekly stays only, Friday to Friday.',
  },
  low: {
    label: 'Spring and fall',
    dates: 'May 15 to June 19, and September 7 to October 15',
    rows: [
      { unit: '2-bedroom cottage or chalet', guests: 'Up to 4', night: 275, week: 1275 },
      { unit: '3-bedroom cottage or chalet', guests: 'Up to 6', night: 300, week: 1500 },
    ],
    rule: 'Minimum stay of 2 nights.',
  },
  pets: 80,
  deposit: { week: 500, weekend: 200 },
};

export const shortTermRates = {
  rows: [
    { period: 'Until Labour Day', site: 'Premium site', day: 85, week: 500 },
    { period: 'Until Labour Day', site: 'Regular site', day: 75, week: 420 },
    { period: 'After Labour Day', site: 'Premium site', day: 75, week: 420 },
    { period: 'After Labour Day', site: 'Regular site', day: 65, week: 350 },
  ],
  extras: [
    { item: 'Extra adult', day: 12, week: 60 },
    { item: 'Boat on site', day: 12, week: 60 },
    { item: 'Boat dock', day: 16, week: 80 },
  ],
  visitors: [
    { item: 'Day visit', price: 6.2 },
    { item: 'Day and overnight', price: 12.39 },
  ],
  checkIn: '12:30 p.m.',
  checkOut: '11:30 a.m.',
};

export const seasonalRates = {
  dates: 'May 7 to October 15',
  from: 4000,
  hydro: 'A $40 seasonal fee, plus the market rate per kWh. Every site is individually metered.',
  docks: [
    { item: 'Double slip, 12 ft wide', price: 350 },
    { item: 'Single slip, 6 ft to 6 ft 6 in wide', price: 380 },
    { item: 'Single slip, 7 ft to 7 ft 6 in wide', price: 450 },
    { item: 'Single slip, 8 ft wide', price: 540 },
    { item: 'Pontoon slip, 9 ft', price: 620 },
  ],
  deposits: [
    {
      item: 'Winter storage deposit',
      price: 1200,
      note: 'Due September 15 and applied to next season. Non-refundable.',
    },
    { item: 'Security deposit', price: 200, note: 'One time. Held until departure.' },
  ],
};

export const boats = {
  rows: [
    { boat: '14 ft fishing boat', detail: '9.9 HP tiller, electric start', day: '$140', week: '$560' },
    { boat: '14 ft fishing boat', detail: '20 or 25 HP tiller, electric start', day: '$180', week: '$720' },
    {
      boat: '16 ft fishing boat',
      detail: '30 HP tiller, electric start, trolling motor',
      day: '$220',
      week: '$880',
    },
    {
      boat: '22 ft fishing pontoon',
      detail: 'Up to 9 people, 4 fishing seats, 50 HP Yamaha',
      day: '$340 weekdays, $400 weekends',
      week: 'Not offered',
    },
    {
      boat: '20 ft fishing pontoon',
      detail: 'Up to 8 people, 2 fishing seats, 50 HP Suzuki',
      day: '$340 weekdays, $400 weekends',
      week: '$1,500',
    },
    { boat: 'Single kayak', detail: 'Registered guests only', day: '$30', week: '$100' },
    { boat: 'Double kayak', detail: 'Registered guests only', day: '$40', week: '$130' },
  ],
  included: [
    'Life jackets and safety equipment with every rental',
    'Fishing boats: up to 20 litres (5 gallons) of gas per day, or 76 litres (20 gallons) per week',
  ],
  deposit: 100,
  weekNote:
    'A rental week runs Friday afternoon to Friday morning and is booked with a cottage stay.',
  requirements:
    'Operators need at least 5 years of boating experience and a Pleasure Craft Operator Card held for at least 5 years.',
  contacts: [
    { role: 'Boat mechanic', name: 'Dave Young', phone: '613-623-8201', href: 'tel:+16136238201' },
    { role: 'Fishing guide', name: 'J.P. Avon', phone: '613-784-0621', href: 'tel:+16137840621' },
  ],
};

// ---------------------------------------------------------------------------
// Resort
// ---------------------------------------------------------------------------

export const amenities = [
  { title: 'Salt water pool', text: 'An outdoor swimming pool with salt water filtration.' },
  { title: 'Marina and gas dock', text: 'Boat slips, gas and oil at the docks, and boat storage.' },
  { title: 'Front desk and store', text: 'Groceries, ice, snacks, personal items and treats for the kids.' },
  { title: 'Coffee shop', text: 'Coffee, Kawartha ice cream, milkshakes, baked goods, fries and poutine.' },
  { title: 'Recreation hall', text: 'A games and recreation hall for rainy days and evening events.' },
  { title: 'Fish cleaning station', text: 'A dedicated station for cleaning the day’s catch.' },
  { title: 'Laundry, washrooms and showers', text: 'Shared washrooms, showers and laundry machines on site.' },
  { title: 'Firewood', text: 'Firewood is available on site for every fire pit.' },
];

export const activities = [
  { when: 'Saturday nights', what: 'Bingo in the recreation hall' },
  { when: 'Sunday mornings', what: 'Hayrides around the property' },
  { when: 'Canada Day', what: 'Celebrations, including fireworks over the lake' },
  { when: 'Summer', what: 'Carnival Day' },
  { when: 'Labour Day weekend', what: 'Halloween in September' },
];

// Front desk, store and coffee shop share the same hours.
export const hours = [
  { days: 'Monday to Thursday', early: '9 a.m. to 2 p.m.', peak: '9 a.m. to 7 p.m.' },
  { days: 'Friday to Sunday', early: '9 a.m. to 7 p.m.', peak: '9 a.m. to 7 p.m.' },
];
export const hoursColumns = { early: 'Until June 19', peak: 'June 19 to September 7' };

export const nearby = [
  'Grocery stores and an LCBO',
  'Golf courses',
  'Restaurants',
  'Pharmacies',
  'Hospital and emergency services',
  'Three rivers for boating and fishing',
];

export const fish = [
  'Largemouth bass',
  'Smallmouth bass',
  'Northern pike',
  'Walleye (yellow pickerel)',
  'Yellow perch',
  'Rock bass',
  'Pumpkinseed',
  'Bluegill',
  'Brown bullhead',
];

export const fishingRegsUrl =
  'https://www.ontario.ca/document/ontario-fishing-regulations-summary/fisheries-management-zone-18';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export const money = (n: number) =>
  n.toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
