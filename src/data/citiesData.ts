import type { City } from '../types/city';

export const CITIES_DATA: City[] = [
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    continent: 'Europe',
    heroImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1520939817895-060bdef4ad1b?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'The City of Light, art, and timeless bohemian romance',
    description: 'Paris blends historic grand boulevards with intimate cobblestone alleyways, world-renowned museums, sidewalk cafés, and quintessential bistro culture. From sunrise overlooking Montmartre to sunset along the Seine, every quarter tells a captivating story.',
    costLevel: 'luxury',
    costIndex: 3,
    avgDailyCostUSD: 195,
    popularity: 98,
    recommendedDurationDays: 4,
    bestTimeToVisit: 'April – October',
    highlights: ['Eiffel Tower', 'Louvre Museum', 'Montmartre & Sacré-Cœur', 'Seine River Cruise', 'Le Marais'],
    featured: true
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    continent: 'Asia',
    heroImage: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1528164344705-475426879c0d?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'Hyper-modern metropolis steeped in centuries of heritage',
    description: 'Tokyo is a mesmerizing juxtaposition of neon-drenched sky-scrapers and serene Shinto shrines. Renowned for its world-class gastronomy, pristine transit, and vibrant neighborhood cultures from Shibuya to Yanaka.',
    costLevel: 'moderate',
    costIndex: 2,
    avgDailyCostUSD: 145,
    popularity: 96,
    recommendedDurationDays: 5,
    bestTimeToVisit: 'March – May & Sept – Nov',
    highlights: ['Shinjuku Gyoen', 'Shibuya Crossing', 'Senso-ji Temple', 'Tsukiji Outer Market', 'Akihabara'],
    featured: true
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    continent: 'Europe',
    heroImage: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1531572753322-ad063cecc140?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1529260830199-42c24126f198?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1543429776-2782fc8e1acd?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'The Eternal City of monumental history and Dolce Vita',
    description: 'An open-air living museum where millennia-old ruins meet lively piazzas, artisanal gelato, and golden sunsets over the Tiber. Rome enchants with grand classical architecture and unmatched culinary passion.',
    costLevel: 'moderate',
    costIndex: 2,
    avgDailyCostUSD: 135,
    popularity: 95,
    recommendedDurationDays: 4,
    bestTimeToVisit: 'April – June & Sept – October',
    highlights: ['Colosseum & Roman Forum', 'Vatican Museums', 'Pantheon', 'Trastevere', 'Trevi Fountain'],
    featured: true
  },
  {
    id: 'new-york',
    name: 'New York City',
    country: 'United States',
    continent: 'Americas',
    heroImage: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576085898323-218337e3e43c?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'The vibrant epicenter of culture, arts, and boundless energy',
    description: 'From iconic skylines and Central Park strolls to world-class Broadway productions and eclectic dining across all five boroughs, New York City offers an electrifying pace unlike anywhere else on Earth.',
    costLevel: 'luxury',
    costIndex: 3,
    avgDailyCostUSD: 230,
    popularity: 97,
    recommendedDurationDays: 4,
    bestTimeToVisit: 'September – November & April – June',
    highlights: ['Central Park', 'Broadway Theater District', 'Brooklyn Bridge', 'Metropolitan Museum of Art', 'High Line'],
    featured: true
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    continent: 'Asia',
    heroImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'Island of the Gods with emerald terraces and spiritual calm',
    description: 'Bali captivates with dramatic volcanic landscapes, verdant jungle ravines in Ubud, world-class surf breaks along Uluwatu, and sacred temple ceremonies rich in Hindu-Balinese traditions.',
    costLevel: 'budget',
    costIndex: 1,
    avgDailyCostUSD: 65,
    popularity: 93,
    recommendedDurationDays: 6,
    bestTimeToVisit: 'April – October',
    highlights: ['Tegallalang Rice Terraces', 'Uluwatu Cliff Temple', 'Ubud Monkey Forest', 'Mount Batur Sunrise Trek', 'Seminyak Beaches'],
    featured: true
  },
  {
    id: 'cape-town',
    name: 'Cape Town',
    country: 'South Africa',
    continent: 'Africa',
    heroImage: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'Dramatic ocean landscapes framed by iconic Table Mountain',
    description: 'A coastal jewel nestled between ocean waves and mountain heights. Discover vibrant Cape Malay cuisine in Bo-Kaap, historic winelands in Constantia, and penguins wandering Boulders Beach.',
    costLevel: 'budget',
    costIndex: 1,
    avgDailyCostUSD: 85,
    popularity: 90,
    recommendedDurationDays: 5,
    bestTimeToVisit: 'November – March',
    highlights: ['Table Mountain Cableway', 'Cape Point & Good Hope', 'Boulders Beach Penguins', 'Kirstenbosch Botanical Gardens', 'V&A Waterfront'],
    featured: false
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    continent: 'Asia',
    heroImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'The cultural soul of Japan with thousand-year temple traditions',
    description: 'Kyoto preserves historic wooden machiya townhouses, contemplative Zen rock gardens, crimson torii gate paths through mountain forests, and traditional kaiseki banquets in Gion.',
    costLevel: 'moderate',
    costIndex: 2,
    avgDailyCostUSD: 130,
    popularity: 94,
    recommendedDurationDays: 3,
    bestTimeToVisit: 'March – May & October – November',
    highlights: ['Fushimi Inari-Taisha', 'Kinkaku-ji (Golden Pavilion)', 'Arashiyama Bamboo Grove', 'Gion Historic District', 'Kiyomizu-dera'],
    featured: false
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    country: 'Spain',
    continent: 'Europe',
    heroImage: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1509805225026-68bcf8cfb12e?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'Gothic quarters, whimsical Gaudí architecture, and Mediterranean warmth',
    description: 'A vibrant Mediterranean city renowned for the architectural mastery of Antoni Gaudí, sun-drenched urban beaches, lively tapas culture in El Born, and relaxed late-evening plazas.',
    costLevel: 'moderate',
    costIndex: 2,
    avgDailyCostUSD: 125,
    popularity: 95,
    recommendedDurationDays: 4,
    bestTimeToVisit: 'May – June & Sept – October',
    highlights: ['Basílica de la Sagrada Família', 'Park Güell', 'Gothic Quarter (Barri Gòtic)', 'Mercat de la Boqueria', 'Casa Batlló'],
    featured: false
  },
  {
    id: 'amsterdam',
    name: 'Amsterdam',
    country: 'Netherlands',
    continent: 'Europe',
    heroImage: 'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584003564911-a7a321c84e1c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576924542784-482833446077?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'Scenic canal networks, artistic masterworks, and bicycle charm',
    description: 'Amsterdam is famed for its Golden Age canals, narrow gabled townhouses, and peaceful bike paths. Home to prestigious galleries including the Van Gogh Museum and Rijksmuseum alongside vibrant neighborhood cafés in the Jordaan.',
    costLevel: 'moderate',
    costIndex: 2,
    avgDailyCostUSD: 155,
    popularity: 92,
    recommendedDurationDays: 3,
    bestTimeToVisit: 'April – September',
    highlights: ['Rijksmuseum', 'Van Gogh Museum', 'Canal Boat Cruise', 'Anne Frank House', 'Jordaan District'],
    featured: false
  },
  {
    id: 'banff',
    name: 'Banff National Park',
    country: 'Canada',
    continent: 'Americas',
    heroImage: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'
    ],
    tagline: 'Pristine turquoise glacial lakes and rugged Canadian Rockies peaks',
    description: 'Located in the heart of the Canadian Rocky Mountains, Banff offers spellbinding alpine vistas, vibrant turquoise waters of Lake Louise and Moraine Lake, and endless hiking and wildlife discovery.',
    costLevel: 'moderate',
    costIndex: 2,
    avgDailyCostUSD: 140,
    popularity: 89,
    recommendedDurationDays: 4,
    bestTimeToVisit: 'June – September (Hiking) or Dec – March (Skiing)',
    highlights: ['Lake Louise', 'Moraine Lake & Valley of the Ten Peaks', 'Banff Gondola & Sulphur Mountain', 'Icefields Parkway', 'Johnston Canyon'],
    featured: false
  }
];
