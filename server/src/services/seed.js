const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Lake = require('../models/Lake');
const Report = require('../models/Report');
const Event = require('../models/Event');

const SEED_LOCK_ID = 'namma-kere-seed';
const SEED_LOCK_TTL_MS = 2 * 60 * 1000;
const SEED_WAIT_MS = 20 * 1000;

const DEMO_ACCOUNTS = {
  citizen: { email: 'citizen@nammakere.in', password: 'Citizen@123', name: 'Priya Rao' },
  official: { email: 'official@nammakere.in', password: 'Official@123', name: 'Anita Gowda' },
  admin: { email: 'admin@nammakere.in', password: 'Admin@123', name: 'Arjun Menon' },
};

const DAY = 24 * 60 * 60 * 1000;

function daysAgo(days, hour = 9, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minutes, 0, 0);
  return date;
}

function daysFromNow(days, hour = 7, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minutes, 0, 0);
  return date;
}

const userSeeds = [
  {
    name: 'Arjun Menon',
    email: 'admin@nammakere.in',
    role: 'admin',
    ward: 'Ward 150 · Bellandur',
    passwordKey: 'admin',
  },
  {
    name: 'Anita Gowda',
    email: 'official@nammakere.in',
    role: 'official',
    ward: 'Ward 150 · Bellandur',
    passwordKey: 'official',
  },
  {
    name: 'Ravi Kumar',
    email: 'official2@nammakere.in',
    role: 'official',
    ward: 'Ward 81 · Hebbal',
    passwordKey: 'official',
  },
  {
    name: 'Priya Rao',
    email: 'citizen@nammakere.in',
    role: 'citizen',
    ward: 'Ward 150 · Bellandur',
    passwordKey: 'citizen',
  },
  { name: 'Kabir Shah', email: 'kabir@example.in', role: 'citizen', ward: 'Ward 174 · HSR Layout', passwordKey: 'citizen' },
  { name: 'Meera Iyer', email: 'meera@example.in', role: 'citizen', ward: 'Ward 80 · Jakkur', passwordKey: 'citizen' },
  { name: 'Rahul Nair', email: 'rahul@example.in', role: 'citizen', ward: 'Ward 151 · Varthur', passwordKey: 'citizen' },
  { name: 'Sneha Kulkarni', email: 'sneha@example.in', role: 'citizen', ward: 'Ward 62 · Ulsoor', passwordKey: 'citizen' },
  { name: 'Vivek Reddy', email: 'vivek@example.in', role: 'citizen', ward: 'Ward 68 · Sankey Tank', passwordKey: 'citizen' },
  { name: 'Aisha Khan', email: 'aisha@example.in', role: 'citizen', ward: 'Ward 176 · Madiwala', passwordKey: 'citizen' },
  { name: 'Deepa Shetty', email: 'deepa@example.in', role: 'citizen', ward: 'Ward 84 · K R Puram', passwordKey: 'citizen' },
];

const lakeSeeds = [
  {
    name: 'Bellandur Lake',
    slug: 'bellandur-lake',
    area: 'Bellandur',
    ward: 'Ward 150',
    official: 'official@nammakere.in',
    coords: { lat: 12.939, lng: 77.67 },
    description:
      "One of Bengaluru's largest lakes, squeezed between tech parks and expanding wards. Sewage and froth have made it a national symbol of the city's water crisis.",
  },
  {
    name: 'Varthur Lake',
    slug: 'varthur-lake',
    area: 'Varthur',
    ward: 'Ward 151',
    official: 'official@nammakere.in',
    coords: { lat: 12.94, lng: 77.74 },
    description:
      'A shallow wetland downstream of Bellandur, important for flood buffering, groundwater recharge and the birds that still stop here.',
  },
  {
    name: 'Halasuru Lake',
    slug: 'halasuru-lake',
    area: 'Halasuru (Ulsoor)',
    ward: 'Ward 62',
    official: 'official2@nammakere.in',
    coords: { lat: 12.982, lng: 77.621 },
    description:
      'A historic lake in the heart of the city, ringed by a walking track, temples and the Ulsoor market. Its health is a daily civic barometer.',
  },
  {
    name: 'Hebbal Lake',
    slug: 'hebbal-lake',
    area: 'Hebbal',
    ward: 'Ward 81',
    official: 'official2@nammakere.in',
    coords: { lat: 13.047, lng: 77.591 },
    description:
      'A restored lake and bird habitat in north Bengaluru, popular with walkers, photographers and the pelicans that visit in winter.',
  },
  {
    name: 'Sankey Tank',
    slug: 'sankey-tank',
    area: 'Malleshwaram',
    ward: 'Ward 68',
    official: 'official2@nammakere.in',
    coords: { lat: 13.008, lng: 77.571 },
    description:
      'A 19th-century tank in Malleshwaram, surrounded by old neighbourhoods and a much-loved walking path. Small leaks and dumping add up here.',
  },
  {
    name: 'Agara Lake',
    slug: 'agara-lake',
    area: 'HSR Layout',
    ward: 'Ward 174',
    official: 'official@nammakere.in',
    coords: { lat: 12.922, lng: 77.639 },
    description:
      'A neighbourhood lake with a walking track, play area and a long history of citizen restoration. It is only as healthy as its next cleanup.',
  },
  {
    name: 'Madiwala Lake',
    slug: 'madiwala-lake',
    area: 'BTM Layout',
    ward: 'Ward 176',
    official: 'official@nammakere.in',
    coords: { lat: 12.914, lng: 77.617 },
    description:
      'A large lake in south-east Bengaluru, bordered by markets and dense settlements. Encroachment and waste are persistent pressures.',
  },
  {
    name: 'Jakkur Lake',
    slug: 'jakkur-lake',
    area: 'Jakkur',
    ward: 'Ward 80',
    official: 'official2@nammakere.in',
    coords: { lat: 13.066, lng: 77.607 },
    description:
      'A restored lake with a constructed wetland that treats incoming sewage before it reaches the water. A working example of what follow-through looks like.',
  },
  {
    name: 'Yele Mallappa Shetty Lake',
    slug: 'yele-mallappa-shetty-lake',
    area: 'K R Puram',
    ward: 'Ward 84',
    official: 'official@nammakere.in',
    coords: { lat: 13.03, lng: 77.68 },
    description:
      'A lake in K R Puram that buffers water for the eastern suburbs and supports local fishing families. Its inlets are its weakest point.',
  },
  {
    name: 'Kaikondrahalli Lake',
    slug: 'kaikondrahalli-lake',
    area: 'Sarjapur Road',
    ward: 'Ward 150',
    official: 'official2@nammakere.in',
    coords: { lat: 12.911, lng: 77.677 },
    description:
      'A community-restored lake near Sarjapur Road, managed with the neighbourhood and a local trust. It shows how visible stewardship changes behaviour.',
  },
];

const reportSeeds = [
  {
    lake: 'bellandur-lake',
    reporter: 'citizen@nammakere.in',
    category: 'sewage',
    severity: 'high',
    status: 'in_progress',
    title: 'Sewage inflow near the Ibblur bridge',
    description:
      'A steady stream of dark, foul-smelling water is entering the lake from the stormwater drain under the bridge. It has been flowing for at least two days and the smell reaches the service road.',
    landmark: 'Stormwater drain under Ibblur bridge',
    timeline: [
      { daysAgo: 4, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 2, status: 'verified', note: 'Verified on site. The inflow is entering from the stormwater drain near the bridge.', by: 'official' },
      { daysAgo: 1, status: 'in_progress', note: 'BWSSB team notified. Temporary bunding placed while the drain is traced upstream.', by: 'official' },
    ],
    upvotes: ['kabir@example.in', 'meera@example.in', 'aisha@example.in', 'rahul@example.in'],
  },
  {
    lake: 'bellandur-lake',
    reporter: 'kabir@example.in',
    category: 'froth',
    severity: 'high',
    status: 'open',
    title: 'Thick froth at the Bellandur outflow',
    description:
      'White foam is spilling over the causeway again and blowing onto the road. It looks worse than last week and there are children walking past it in the morning.',
    landmark: 'Bellandur lake outflow causeway',
    timeline: [
      { daysAgo: 1, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['citizen@nammakere.in', 'sneha@example.in', 'vivek@example.in'],
  },
  {
    lake: 'bellandur-lake',
    reporter: 'meera@example.in',
    category: 'garbage',
    severity: 'medium',
    status: 'verified',
    title: 'Garbage dumped along the northern bund',
    description:
      'A fresh pile of household waste and construction debris has appeared along the walking path. It is attracting dogs and will be in the water after the next rain.',
    landmark: 'Northern bund, near the apartment gate',
    timeline: [
      { daysAgo: 6, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 2, status: 'verified', note: 'Site visit done. The pile is on the lake boundary and needs a lifting truck.', by: 'official' },
    ],
    upvotes: ['kabir@example.in', 'deepa@example.in'],
  },
  {
    lake: 'bellandur-lake',
    reporter: 'vivek@example.in',
    category: 'fishkill',
    severity: 'high',
    status: 'resolved',
    title: 'Fish kill near the Bellandur gate',
    description:
      'Several dead fish are floating near the eastern gate. The water has a green film and a strong smell. This is the third time this month.',
    landmark: 'Eastern gate, near the guard room',
    timeline: [
      { daysAgo: 18, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 16, status: 'verified', note: 'Verified with the lake marshals. Water sample collected.', by: 'official' },
      { daysAgo: 12, status: 'resolved', note: 'Floating fish removed and a water-quality sample shared with the ward office. Aeration unit is being checked.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'meera@example.in', 'sneha@example.in', 'aisha@example.in', 'rahul@example.in'],
  },
  {
    lake: 'bellandur-lake',
    reporter: 'aisha@example.in',
    category: 'encroachment',
    severity: 'medium',
    status: 'open',
    title: 'Construction debris narrowing the wetland edge',
    description:
      'Truckloads of debris have been dumped on the wetland edge behind the new layout. The boundary stones are no longer visible and the water channel is getting narrower.',
    landmark: 'Wetland edge behind the new layout',
    timeline: [
      { daysAgo: 9, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['vivek@example.in', 'kabir@example.in'],
  },
  {
    lake: 'varthur-lake',
    reporter: 'rahul@example.in',
    category: 'sewage',
    severity: 'high',
    status: 'in_progress',
    title: 'Raw sewage entering from Varthur Kodi',
    description:
      'Black water is flowing into the lake from the Varthur Kodi side. The channel is wide and the flow is continuous. There is a visible grease layer on the surface.',
    landmark: 'Varthur Kodi inlet',
    timeline: [
      { daysAgo: 7, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 3, status: 'verified', note: 'Confirmed with the panchayat. The source is a broken sewer line upstream.', by: 'official' },
      { daysAgo: 2, status: 'in_progress', note: 'Temporary diversion channel dug. Permanent repair is scheduled with the utility.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'meera@example.in', 'deepa@example.in', 'sneha@example.in'],
  },
  {
    lake: 'varthur-lake',
    reporter: 'sneha@example.in',
    category: 'froth',
    severity: 'high',
    status: 'open',
    title: 'Frothing near the Varthur causeway',
    description:
      'Foam is collecting against the causeway and drifting into the fields. It has a chemical smell and leaves a residue on the rocks when it dries.',
    landmark: 'Varthur causeway',
    timeline: [
      { daysAgo: 2, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['rahul@example.in', 'aisha@example.in', 'kabir@example.in'],
  },
  {
    lake: 'varthur-lake',
    reporter: 'deepa@example.in',
    category: 'garbage',
    severity: 'low',
    status: 'resolved',
    title: 'Plastic waste collected at the inlet',
    description:
      'A large mat of plastic bottles and wrappers is stuck at the inlet screen. It is blocking flow and will break up into the lake if it is not removed.',
    landmark: 'Inlet screen on the western path',
    timeline: [
      { daysAgo: 22, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 15, status: 'resolved', note: 'Waste cleared by the lake team. Two additional bins placed at the path entrance.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'meera@example.in'],
  },
  {
    lake: 'halasuru-lake',
    reporter: 'meera@example.in',
    category: 'garbage',
    severity: 'medium',
    status: 'resolved',
    title: 'Plastic waste along the walking track',
    description:
      'Cups, plates and plastic bags are scattered along the eastern walking track after the weekend. The bins are full and the waste is blowing towards the water.',
    landmark: 'Eastern walking track',
    timeline: [
      { daysAgo: 12, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 11, status: 'verified', note: 'Confirmed. The contractor missed the weekend collection.', by: 'official' },
      { daysAgo: 5, status: 'resolved', note: 'Track cleaned and an extra collection round added for weekends. Follow-up inspection done.', by: 'official' },
    ],
    upvotes: ['kabir@example.in', 'sneha@example.in', 'deepa@example.in'],
  },
  {
    lake: 'halasuru-lake',
    reporter: 'aisha@example.in',
    category: 'other',
    severity: 'low',
    status: 'verified',
    title: 'Idol immersion remnants near the ghat',
    description:
      'Clay, flowers and wrapping material are still in the water near the ghat three days after the festival. Some of it is stuck in the reeds.',
    landmark: 'Ghat near the temple side',
    timeline: [
      { daysAgo: 3, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 1, status: 'verified', note: 'Verified. A cleanup is being scheduled with the temple committee.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'rahul@example.in'],
  },
  {
    lake: 'halasuru-lake',
    reporter: 'kabir@example.in',
    category: 'sewage',
    severity: 'medium',
    status: 'open',
    title: 'Sewage smell near the eastern steps',
    description:
      'There is a strong sewage smell around the eastern steps in the evening. The water near the steps looks grey and there is a small oily film on the surface.',
    landmark: 'Eastern steps',
    timeline: [
      { daysAgo: 5, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['meera@example.in', 'vivek@example.in', 'aisha@example.in'],
  },
  {
    lake: 'hebbal-lake',
    reporter: 'sneha@example.in',
    category: 'fishkill',
    severity: 'medium',
    status: 'verified',
    title: 'Algae bloom near the bird habitat',
    description:
      'A thick green layer has formed near the bird habitat. The water looks stagnant and there are a few small fish floating at the edge.',
    landmark: 'Bird habitat, north shore',
    timeline: [
      { daysAgo: 8, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 4, status: 'verified', note: 'Verified with the lake gardener. A water sample has been sent for testing.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'kabir@example.in', 'deepa@example.in'],
  },
  {
    lake: 'hebbal-lake',
    reporter: 'citizen@nammakere.in',
    category: 'other',
    severity: 'low',
    status: 'resolved',
    title: 'Broken fence near the north entrance',
    description:
      'A section of the fence is bent and the gap is wide enough for two-wheelers to enter the lake edge. It is also a safety risk for children.',
    landmark: 'North entrance, near the parking area',
    timeline: [
      { daysAgo: 16, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 9, status: 'resolved', note: 'Fence repaired and the gap closed. A no-entry board has been installed.', by: 'official' },
    ],
    upvotes: ['sneha@example.in', 'rahul@example.in'],
  },
  {
    lake: 'hebbal-lake',
    reporter: 'rahul@example.in',
    category: 'garbage',
    severity: 'medium',
    status: 'open',
    title: 'Garbage bins overflowing at the parking lot',
    description:
      'The bins near the parking lot have not been emptied for three days. Waste is falling out and the wind is carrying it towards the lake.',
    landmark: 'Main parking lot',
    timeline: [
      { daysAgo: 3, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['meera@example.in', 'vivek@example.in'],
  },
  {
    lake: 'sankey-tank',
    reporter: 'vivek@example.in',
    category: 'other',
    severity: 'medium',
    status: 'resolved',
    title: 'Oil sheen near the west bund',
    description:
      'A rainbow-coloured oil sheen is spreading from the west bund towards the middle of the tank. It smells like diesel and is drifting slowly.',
    landmark: 'West bund, near the old pump house',
    timeline: [
      { daysAgo: 11, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 9, status: 'verified', note: 'Confirmed. Likely from a parked generator near the pump house.', by: 'official' },
      { daysAgo: 4, status: 'resolved', note: 'Oil booms deployed and the generator was removed. Surface looks clear in a follow-up check.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'kabir@example.in', 'aisha@example.in'],
  },
  {
    lake: 'sankey-tank',
    reporter: 'deepa@example.in',
    category: 'garbage',
    severity: 'low',
    status: 'open',
    title: 'Plastic bottles floating near the boat jetty',
    description:
      'A cluster of plastic bottles is floating near the boat jetty and getting trapped in the reeds. It looks like it came from the stormwater drain after the rain.',
    landmark: 'Boat jetty',
    timeline: [
      { daysAgo: 6, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['meera@example.in', 'sneha@example.in'],
  },
  {
    lake: 'agara-lake',
    reporter: 'citizen@nammakere.in',
    category: 'garbage',
    severity: 'medium',
    status: 'in_progress',
    title: "Garbage pile near the children's park",
    description:
      'A pile of waste has been dumped just outside the park fence. It includes food waste and broken glass, and it is attracting stray dogs near the play area.',
    landmark: "Children's park, south gate",
    timeline: [
      { daysAgo: 5, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 2, status: 'verified', note: 'Verified. The waste is outside the lake boundary but inside the park buffer.', by: 'official' },
      { daysAgo: 1, status: 'in_progress', note: 'BBMP marshals notified. A lifting truck is scheduled for tomorrow morning.', by: 'official' },
    ],
    upvotes: ['kabir@example.in', 'meera@example.in', 'rahul@example.in'],
  },
  {
    lake: 'agara-lake',
    reporter: 'kabir@example.in',
    category: 'sewage',
    severity: 'high',
    status: 'verified',
    title: 'Sewage smell at the eastern inlet',
    description:
      'There is a strong sewage smell at the eastern inlet and the water is cloudy. The inlet is close to the walking path and the smell is noticeable in the morning.',
    landmark: 'Eastern inlet, near the bridge',
    timeline: [
      { daysAgo: 3, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 1, status: 'verified', note: 'Verified. The inlet is receiving grey water from a nearby layout.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'sneha@example.in', 'vivek@example.in'],
  },
  {
    lake: 'agara-lake',
    reporter: 'meera@example.in',
    category: 'froth',
    severity: 'low',
    status: 'resolved',
    title: 'Foam near the lake steps',
    description:
      'Small patches of foam are forming near the steps after the aeration runs. It disappears by noon but leaves a scum line on the steps.',
    landmark: 'Main lake steps',
    timeline: [
      { daysAgo: 20, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 14, status: 'resolved', note: 'Aeration schedule adjusted and the steps cleaned. No foam seen in the last three checks.', by: 'official' },
    ],
    upvotes: ['deepa@example.in', 'aisha@example.in'],
  },
  {
    lake: 'madiwala-lake',
    reporter: 'aisha@example.in',
    category: 'encroachment',
    severity: 'high',
    status: 'open',
    title: 'Encroachment near the southern boundary',
    description:
      'A temporary shed and a parking area have appeared on the southern boundary. The boundary stones are covered and the access path to the lake is blocked.',
    landmark: 'Southern boundary, near the market side',
    timeline: [
      { daysAgo: 10, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['citizen@nammakere.in', 'kabir@example.in', 'meera@example.in', 'rahul@example.in'],
  },
  {
    lake: 'madiwala-lake',
    reporter: 'rahul@example.in',
    category: 'fishkill',
    severity: 'high',
    status: 'resolved',
    title: 'Fish kill after the weekend',
    description:
      'Dozens of dead fish are floating near the southern shore after the weekend. The water is dark and there is a strong smell along the path.',
    landmark: 'Southern shore',
    timeline: [
      { daysAgo: 25, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 24, status: 'verified', note: 'Verified. Low oxygen likely after the sewage inflow. Sample collected.', by: 'official' },
      { daysAgo: 19, status: 'resolved', note: 'Fish removed and the inlet diversion extended. Oxygen levels checked twice since.', by: 'official' },
    ],
    upvotes: ['sneha@example.in', 'vivek@example.in', 'deepa@example.in'],
  },
  {
    lake: 'madiwala-lake',
    reporter: 'sneha@example.in',
    category: 'garbage',
    severity: 'medium',
    status: 'verified',
    title: 'Waste dumped near the Madiwala market side',
    description:
      'Vegetable waste and plastic bags are being dumped near the market-side gate. The pile has grown over the weekend and is starting to spill towards the lake.',
    landmark: 'Market-side gate',
    timeline: [
      { daysAgo: 4, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 2, status: 'verified', note: 'Verified. The market contractor has been asked to clear it within 48 hours.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'kabir@example.in'],
  },
  {
    lake: 'jakkur-lake',
    reporter: 'citizen@nammakere.in',
    category: 'sewage',
    severity: 'high',
    status: 'resolved',
    title: 'Untreated inflow from the nearby layout',
    description:
      'Grey water is entering the wetland from the new layout. The inlet is partially blocked and the water is pooling before it reaches the treatment bed.',
    landmark: 'Wetland inlet, north side',
    timeline: [
      { daysAgo: 14, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 12, status: 'verified', note: 'Confirmed with the lake group. The layout connection is not on the sewer network.', by: 'official' },
      { daysAgo: 6, status: 'resolved', note: 'Wetland filter cleaned and the inflow diverted to the treatment bed. Water is flowing again.', by: 'official' },
    ],
    upvotes: ['meera@example.in', 'aisha@example.in', 'rahul@example.in'],
  },
  {
    lake: 'jakkur-lake',
    reporter: 'deepa@example.in',
    category: 'garbage',
    severity: 'low',
    status: 'open',
    title: 'Plastic waste near the bird watch tower',
    description:
      'Plastic bags and wrappers are stuck in the reeds near the bird watch tower. It is a small pile but it is right where the birds feed.',
    landmark: 'Bird watch tower',
    timeline: [
      { daysAgo: 2, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['kabir@example.in', 'sneha@example.in'],
  },
  {
    lake: 'yele-mallappa-shetty-lake',
    reporter: 'vivek@example.in',
    category: 'garbage',
    severity: 'medium',
    status: 'verified',
    title: 'Plastic waste clogging the inlet',
    description:
      'The inlet is choked with plastic and thermocol. Water is backing up on the road side and the flow into the lake has slowed to a trickle.',
    landmark: 'Main inlet, near the road bridge',
    timeline: [
      { daysAgo: 8, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 3, status: 'verified', note: 'Verified. The blockage is significant and needs a machine-assisted cleanup.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'deepa@example.in'],
  },
  {
    lake: 'yele-mallappa-shetty-lake',
    reporter: 'kabir@example.in',
    category: 'sewage',
    severity: 'high',
    status: 'open',
    title: 'Sewage channel flowing into the lake',
    description:
      'A sewage channel is flowing directly into the lake on the eastern side. The water is black and the smell is strong enough to reach the main road.',
    landmark: 'Eastern inlet',
    timeline: [
      { daysAgo: 5, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['meera@example.in', 'vivek@example.in', 'aisha@example.in'],
  },
  {
    lake: 'kaikondrahalli-lake',
    reporter: 'meera@example.in',
    category: 'froth',
    severity: 'medium',
    status: 'open',
    title: 'Foam near the amphitheatre',
    description:
      'Foam is forming near the amphitheatre steps after the latest rain. It is not thick yet, but it is in the same spot as last month.',
    landmark: 'Amphitheatre steps',
    timeline: [
      { daysAgo: 1, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
    ],
    upvotes: ['kabir@example.in', 'rahul@example.in'],
  },
  {
    lake: 'kaikondrahalli-lake',
    reporter: 'aisha@example.in',
    category: 'other',
    severity: 'low',
    status: 'resolved',
    title: 'Broken signboard near the east gate',
    description:
      'The lake rules signboard has fallen over and is blocking part of the path. It has been like this for a week and someone could trip over it.',
    landmark: 'East gate',
    timeline: [
      { daysAgo: 17, status: 'open', note: 'Report submitted by a citizen.', by: 'reporter' },
      { daysAgo: 11, status: 'resolved', note: 'Signboard repaired and re-installed. Path is clear.', by: 'official' },
    ],
    upvotes: ['citizen@nammakere.in', 'sneha@example.in'],
  },
];

const eventSeeds = [
  {
    lake: 'bellandur-lake',
    title: 'Bellandur bund cleanup',
    description:
      'Join neighbours for a two-hour cleanup of the northern bund. Gloves, bags and water will be provided. Wear closed shoes and bring a reusable bottle.',
    startsAt: daysFromNow(4, 7),
    meetingPoint: 'Northern bund gate, near the apartment junction',
    capacity: 60,
    createdBy: 'official@nammakere.in',
    attendees: [
      'citizen@nammakere.in',
      'kabir@example.in',
      'meera@example.in',
      'rahul@example.in',
      'sneha@example.in',
      'vivek@example.in',
      'aisha@example.in',
      'deepa@example.in',
    ],
  },
  {
    lake: 'agara-lake',
    title: 'Agara Lake waste audit',
    description:
      'A citizen-led waste audit of the eastern shoreline. We will sort waste, photograph the hotspots and file reports together. Great for first-time volunteers.',
    startsAt: daysFromNow(6, 7, 30),
    meetingPoint: 'Agara Lake main gate',
    capacity: 40,
    createdBy: 'official@nammakere.in',
    attendees: ['citizen@nammakere.in', 'kabir@example.in', 'meera@example.in', 'aisha@example.in'],
  },
  {
    lake: 'sankey-tank',
    title: 'Sankey Tank plastic survey',
    description:
      'A quiet morning walk to map plastic hotspots around the tank. We will record locations and upload them to the lake page. Coffee afterwards for everyone who joins.',
    startsAt: daysFromNow(9, 7),
    meetingPoint: 'Sankey Tank west gate',
    capacity: 35,
    createdBy: 'official2@nammakere.in',
    attendees: ['kabir@example.in', 'sneha@example.in', 'deepa@example.in'],
  },
  {
    lake: 'jakkur-lake',
    title: 'Jakkur wetland planting',
    description:
      'Help plant native reeds along the wetland edge. The lake group will guide the planting and explain how the constructed wetland cleans incoming water.',
    startsAt: daysFromNow(12, 7, 30),
    meetingPoint: 'Jakkur Lake bird watch tower',
    capacity: 50,
    createdBy: 'official2@nammakere.in',
    attendees: ['citizen@nammakere.in', 'meera@example.in', 'rahul@example.in', 'vivek@example.in'],
  },
  {
    lake: 'halasuru-lake',
    title: 'Ulsoor Lake morning walk',
    description:
      'A completed community walk and waste pick-up around the eastern track. This event is kept on the page so neighbours can see what was done.',
    startsAt: daysAgo(6, 7),
    meetingPoint: 'Ulsoor Lake eastern entrance',
    capacity: 40,
    createdBy: 'official2@nammakere.in',
    attendees: [
      'citizen@nammakere.in',
      'kabir@example.in',
      'meera@example.in',
      'sneha@example.in',
      'deepa@example.in',
      'aisha@example.in',
    ],
  },
];

function seedLocks() {
  return mongoose.connection.collection('seed_locks');
}

/**
 * A database-level lock, because two Vercel cold starts can run concurrently on the
 * first page load and otherwise seed the same empty database twice.
 *
 * - A `complete` lock is reused only when the database has been emptied.
 * - A `running` lock older than the TTL is treated as a crashed instance and taken over.
 */
async function acquireSeedLock() {
  const locks = seedLocks();
  const now = new Date();

  const takeover = await locks.findOneAndUpdate(
    {
      _id: SEED_LOCK_ID,
      $or: [
        { status: 'complete' },
        {
          status: 'running',
          startedAt: { $lt: new Date(now.getTime() - SEED_LOCK_TTL_MS) },
        },
      ],
    },
    { $set: { status: 'running', startedAt: now }, $unset: { completedAt: '' } },
    { returnDocument: 'after' }
  );
  if (takeover) return true;

  try {
    await locks.insertOne({ _id: SEED_LOCK_ID, status: 'running', startedAt: now });
    return true;
  } catch (error) {
    if (error && error.code === 11000) return false;
    throw error;
  }
}

async function markSeedComplete() {
  await seedLocks().updateOne(
    { _id: SEED_LOCK_ID },
    { $set: { status: 'complete', completedAt: new Date() } }
  );
}

async function releaseSeedLock() {
  await seedLocks().deleteOne({ _id: SEED_LOCK_ID });
}

async function waitForSeedCompletion() {
  const deadline = Date.now() + SEED_WAIT_MS;

  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const lock = await seedLocks().findOne({ _id: SEED_LOCK_ID });

    if (lock && lock.status === 'complete') {
      return { seeded: false, reason: 'seed completed by another instance' };
    }

    if (!lock) break; // the holder failed and released the lock
  }

  return { seeded: false, reason: 'another instance is seeding; retry shortly' };
}

async function seedData({ force = false } = {}) {
  if (force) {
    await Promise.all([
      Event.deleteMany({}),
      Report.deleteMany({}),
      Lake.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const [citizenHash, officialHash, adminHash] = await Promise.all([
    bcrypt.hash(DEMO_ACCOUNTS.citizen.password, 12),
    bcrypt.hash(DEMO_ACCOUNTS.official.password, 12),
    bcrypt.hash(DEMO_ACCOUNTS.admin.password, 12),
  ]);

  const passwordHashes = {
    citizen: citizenHash,
    official: officialHash,
    admin: adminHash,
  };

  const users = await User.insertMany(
    userSeeds.map((user) => ({
      name: user.name,
      email: user.email,
      role: user.role,
      ward: user.ward,
      password: passwordHashes[user.passwordKey],
    }))
  );

  const userByEmail = new Map(users.map((user) => [user.email, user]));
  const admin = userByEmail.get('admin@nammakere.in');

  const lakes = await Lake.insertMany(
    lakeSeeds.map((lake) => ({
      name: lake.name,
      slug: lake.slug,
      area: lake.area,
      ward: lake.ward,
      description: lake.description,
      coords: lake.coords,
      official: userByEmail.get(lake.official)?._id || null,
    }))
  );

  const lakeBySlug = new Map(lakes.map((lake) => [lake.slug, lake]));

  const reportDocs = reportSeeds.map((seed) => {
    const lake = lakeBySlug.get(seed.lake);
    const reporter = userByEmail.get(seed.reporter);
    if (!lake || !reporter) throw new Error(`Bad seed reference: ${seed.lake}/${seed.reporter}`);

    const updates = seed.timeline.map((step) => {
      let by;
      if (step.by === 'reporter') by = reporter._id;
      else if (step.by === 'official') by = lake.official || admin._id;
      else by = userByEmail.get(step.by)?._id || admin._id;

      return {
        by,
        status: step.status,
        note: step.note,
        at: daysAgo(step.daysAgo, step.hour || 9, step.minute || 0),
      };
    });

    updates.sort((a, b) => new Date(a.at) - new Date(b.at));

    const upvotes = seed.upvotes
      .map((email) => userByEmail.get(email)?._id)
      .filter((id) => id && id.toString() !== reporter._id.toString());

    return {
      lake: lake._id,
      reporter: reporter._id,
      category: seed.category,
      title: seed.title,
      description: seed.description,
      severity: seed.severity,
      status: seed.status,
      landmark: seed.landmark,
      photo: '',
      upvotes,
      assignedTo: lake.official || null,
      updates,
      createdAt: updates[0].at,
      updatedAt: updates[updates.length - 1].at,
    };
  });

  await Report.insertMany(reportDocs, { timestamps: false });

  const eventDocs = eventSeeds.map((seed) => {
    const lake = lakeBySlug.get(seed.lake);
    const creator = userByEmail.get(seed.createdBy);
    if (!lake || !creator) throw new Error(`Bad event reference: ${seed.lake}`);

    return {
      lake: lake._id,
      title: seed.title,
      description: seed.description,
      startsAt: seed.startsAt,
      meetingPoint: seed.meetingPoint,
      capacity: seed.capacity,
      attendees: seed.attendees
        .map((email) => userByEmail.get(email)?._id)
        .filter(Boolean),
      createdBy: creator._id,
      status: 'active',
    };
  });

  await Event.insertMany(eventDocs);

  return {
    seeded: true,
    counts: {
      users: users.length,
      lakes: lakes.length,
      reports: reportDocs.length,
      events: eventDocs.length,
    },
  };
}

async function seedDatabase({ force = false } = {}) {
  const existing = await User.countDocuments();
  if (existing > 0 && !force) {
    return { seeded: false, reason: 'database already has users' };
  }

  if (force) {
    const result = await seedData({ force: true });
    await markSeedComplete().catch(() => {});
    return result;
  }

  const acquired = await acquireSeedLock();
  if (!acquired) return waitForSeedCompletion();

  try {
    // Another instance may have finished between the first count and the lock.
    if ((await User.countDocuments()) > 0) {
      await markSeedComplete().catch(() => {});
      return { seeded: false, reason: 'database already has users' };
    }

    const result = await seedData();
    await markSeedComplete().catch(() => {});
    return result;
  } catch (error) {
    await releaseSeedLock().catch(() => {});
    throw error;
  }
}

let seedPromise = null;

function ensureSeed() {
  if (!seedPromise) {
    seedPromise = seedDatabase().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

module.exports = { seedDatabase, ensureSeed, DEMO_ACCOUNTS };
