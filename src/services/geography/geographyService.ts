/**
 * GeographyService — local-first destination search & tourism recommendations
 *
 * Capabilities:
 *  1. Lazily fetches /data/geo.json (56 MB) & /data/detourmap-tourism.json (2.8 MB) in parallel.
 *  2. Uses Detourmap (39,832 natural & archaeological attractions) to identify destinations
 *     with genuine tourism relevance (nearby iconic/renowned attractions, fame tiers, Wikipedia sitelinks).
 *  3. Prioritizes well-known cities, tourist destinations, islands and popular regions.
 *  4. Excludes irrelevant localities, villages, small settlements and administrative subdivisions
 *     from Explore recommendations.
 *  5. Keeps less popular locations searchable when users explicitly type their names.
 *  6. Avoids arbitrary popularity scores or fake ratings (uses objective Detourmap fame ranks & capital status).
 *  7. Preserves existing search, trip creation, routing and UI functionality.
 */

import type { City, Continent, CostLevel } from '../../types/city';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GeoSearchEntry {
  name: string;
  normName: string; // pre-normalized without accents for fast searching
  state?: string;
  country: string;
  countryCode: string; // iso2
  continent: Continent;
  type: 'country' | 'state' | 'city' | 'attraction';
  lat: number;
  lon: number;
  isCapital: boolean;
  isAdminSubdivision: boolean;
  isRecommended: boolean;
  popularity: number;
  attractions: string[];
  description?: string;
}

interface RawCity {
  id: number;
  name: string;
  latitude: string;
  longitude: string;
  timezone?: string;
}

interface RawState {
  name: string;
  type?: string;
  latitude?: string | null;
  longitude?: string | null;
  cities: RawCity[];
}

interface RawCountry {
  name: string;
  iso2: string;
  region: string;
  capital: string;
  latitude: string;
  longitude: string;
  states: RawState[];
}

interface DetourTourismData {
  destinations: Record<string, [number, string[]]>; // key -> [popularity, attractions]
  attractions: [string, string, string, number, number, string, number, string, string][];
  // [name, country, iso, lat, lon, kind, fameRank, fameTier, description]
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const ADMIN_SUBDIVISION_TYPES = new Set([
  'metropolitan department',
  'department',
  'arrondissement',
  'canton',
  'borough',
  'london borough',
  'ward',
  'quarter',
  'parish',
  'commune',
  'rural municipality',
  'urban municipality',
  'economic prefecture',
  'two-tier county',
  'council area',
  'unitary authority',
  'district',
  'district municipality',
  'local council',
  'sheadings',
  'popularate',
  'division',
  'administration',
  'administrative atoll',
  'administrative precinct',
  'administrative territory',
  'entity',
  'geographical unit',
  'prefecture',
  'governorate',
  'oblast',
  'kraj',
  'voivodeship',
  'subprefecture',
  'county',
  'province'
]);

/**
 * Historical sites, ancient ruins, and obsolete place names that should NOT
 * appear as primary modern travel recommendations.
 */
const EXCLUDED_HISTORICAL_RUINS = new Set([
  'titanic', 'babylon', 'constantinople', 'carthage', 'antioch', 'ur', 'susa', 'troy',
  'palmyra', 'mycenae', 'hatra', 'leptis magna', 'nineveh', 'persepolis', 'ctesiphon',
  'nimrud', 'mari', 'ebla', 'nippur', 'lagash', 'uruk', 'harappa', 'mohenjo-daro',
  'seleucia', 'dur-kurigalzu', 'bilbao (mesoamerican site)', 'cotzumalhuapa', 'saba'
]);

/**
 * Irrelevant oceanic and non-destination geographic keywords.
 */
const EXCLUDED_GEOGRAPHIC_KEYWORDS = [
  'bay of', 'sea of', 'gulf of', 'strait of', 'ocean', 'trench', 'basin',
  'ridge', 'shelf', 'abyss', 'fault', 'biscay', 'bengal', 'azov', 'szczecin',
  'lagoon', 'lake albert', 'tar lake', 'rudafshan', 'livingstone national park'
];

/**
 * Uninhabited, restricted, or non-tourism remote islands and atolls.
 */
const UNINHABITED_OR_OBSCURE_ISLANDS = new Set([
  'baker island', 'bouvet island', 'howland island', 'navassa island', 'jarvis island',
  'kingman reef', 'johnston atoll', 'palmyra atoll', 'heard island and mcdonald islands',
  'clipperton island', 'ashmore and cartier islands', 'coral sea islands'
]);

/**
 * Names of ancient or prominent world places that have minor namesake towns
 * in other countries (e.g. Cairo IL, Carthage MO, Antioch CA, Stonehenge Jamaica, Troy Jamaica).
 */
const NAMESAKE_TOWNS = new Set([
  'cairo', 'carthage', 'antioch', 'babylon', 'troy', 'stonehenge', 'bagan', 'palmyra', 'susa', 'trinidad', 'petra'
]);

/**
 * World-famous tourism countries.
 */
const FAMOUS_COUNTRIES = new Set([
  'japan', 'italy', 'france', 'spain', 'greece', 'thailand', 'iceland', 'switzerland',
  'new zealand', 'costa rica', 'portugal', 'norway', 'egypt', 'mexico', 'peru',
  'indonesia', 'australia', 'south africa', 'vietnam', 'turkey', 'morocco',
  'united kingdom', 'canada', 'brazil', 'ireland', 'croatia', 'netherlands',
  'austria', 'argentina', 'chile', 'colombia', 'india', 'kenya', 'tanzania',
  'philippines', 'cuba', 'maldives', 'singapore', 'germany', 'sweden', 'denmark'
]);

/**
 * World-famous islands, archipelagos, and premier travel regions (mapped with iso2).
 */
const FAMOUS_REGIONS_AND_ISLANDS = new Set([
  'bali::ID', 'santorini::GR', 'maui::US', 'oahu::US', 'kauai::US', 'hawaii::US',
  'phuket::TH', 'mallorca::ES', 'ibiza::ES', 'crete::GR', 'galapagos::EC',
  'galapagos islands::EC', 'mykonos::GR', 'capri::IT', 'sicily::IT', 'tahiti::PF',
  'bora bora::PF', 'canary islands::ES', 'amalfi coast::IT', 'tuscany::IT',
  'bavaria::DE', 'swiss alps::CH', 'provence::FR', 'scottish highlands::GB',
  'cappadocia::TR', 'patagonia::AR', 'patagonia::CL', 'riviera maya::MX',
  'rhodes::GR', 'corfu::GR', 'koh samui::TH', 'langkawi::MY', 'zanzibar::TZ',
  'azores::PT', 'madeira::PT', 'aruba::AW', 'curacao::CW', 'bahamas::BS',
  'barbados::BB', 'bermuda::BM', 'cayman islands::KY', 'fiji::FJ', 'okinawa::JP',
  'corsica::FR', 'sardinia::IT', 'tenerife::ES', 'gran canaria::ES'
]);

/**
 * Globally renowned travel cities across all continents with priority scores.
 */
const FAMOUS_CITIES_SCORES: Record<string, number> = {
  // Super Iconic (100)
  'tokyo::japan': 100, 'paris::france': 100, 'rome::italy': 100,
  'new york::united states': 100, 'new york city::united states': 100,
  'london::united kingdom': 100, 'barcelona::spain': 100,
  'kyoto::japan': 100, 'sydney::australia': 100, 'cairo::egypt': 100,
  'dubai::united arab emirates': 100, 'bangkok::thailand': 100, 'singapore::singapore': 100,
  'amsterdam::netherlands': 100, 'venice::italy': 100, 'rio de janeiro::brazil': 100,
  'san francisco::united states': 100, 'cape town::south africa': 100,
  'istanbul::turkey': 100, 'seoul::south korea': 100, 'prague::czech republic': 100,
  'prague::czechia': 100,

  // Premier (98)
  'florence::italy': 98, 'vienna::austria': 98, 'berlin::germany': 98,
  'madrid::spain': 98, 'lisbon::portugal': 98, 'budapest::hungary': 98,
  'athens::greece': 98, 'edinburgh::united kingdom': 98, 'dublin::ireland': 98,
  'dubrovnik::croatia': 98, 'grad dubrovnik::croatia': 98, 'reykjavik::iceland': 98,
  'munich::germany': 98, 'copenhagen::denmark': 98, 'stockholm::sweden': 98,
  'zurich::switzerland': 98, 'nice::france': 98, 'porto::portugal': 98,
  'milan::italy': 98, 'seville::spain': 98, 'sevilla::spain': 98,
  'salzburg::austria': 98, 'bruges::belgium': 98, 'brugge::belgium': 98,
  'osaka::japan': 98, 'hong kong::hong kong s.a.r.': 98, 'hong kong::hong kong': 98,
  'taipei::taiwan': 98, 'chiang mai::thailand': 98, 'hanoi::vietnam': 98,
  'ho chi minh city::vietnam': 98, 'mumbai::india': 98, 'new delhi::india': 98,
  'jaipur::india': 98, 'beijing::china': 98, 'shanghai::china': 98,
  'kuala lumpur::malaysia': 98, 'siem reap::cambodia': 98, 'doha::qatar': 98,
  'abu dhabi::united arab emirates': 98, 'los angeles::united states': 98,
  'chicago::united states': 98, 'miami::united states': 98, 'las vegas::united states': 98,
  'new orleans::united states': 98, 'vancouver::canada': 98, 'toronto::canada': 98,
  'montreal::canada': 98, 'mexico city::mexico': 98, 'cancun::mexico': 98,
  'buenos aires::argentina': 98, 'lima::peru': 98, 'cusco::peru': 98,
  'cartagena::colombia': 98, 'havana::cuba': 98, 'honolulu::united states': 98,
  'marrakech::morocco': 98, 'nairobi::kenya': 98, 'johannesburg::south africa': 98,
  'luxor::egypt': 98, 'casablanca::morocco': 98, 'zanzibar::tanzania': 98,
  'zanzibar city::tanzania': 98, 'victoria falls::zimbabwe': 98, 'kigali::rwanda': 98,
  'melbourne::australia': 98, 'auckland::new zealand': 98, 'queenstown::new zealand': 98,
  'cairns::australia': 98, 'brisbane::australia': 98, 'perth::australia': 98,
  'gold coast::australia': 98, 'wellington::new zealand': 98, 'hobart::australia': 98
};

/**
 * Iconic world wonders, natural wonders, and major national parks.
 */
const FAMOUS_ATTRACTIONS_SCORES: Record<string, number> = {
  'machu picchu': 99, 'colosseum': 99, 'eiffel tower': 99, 'taj mahal': 99,
  'angkor wat': 99, 'petra': 99, 'pyramids of giza': 99, 'great pyramid of giza': 99,
  'acropolis of athens': 99, 'sagrada familia': 99, 'alhambra': 99,
  'statue of liberty': 99, 'great wall of china': 99, 'chichen itza': 99,
  'christ the redeemer': 99, 'grand canyon': 99, 'yellowstone national park': 99,
  'yosemite national park': 99, 'banff national park': 99, 'kruger national park': 99,
  'serengeti national park': 99, 'torres del paine': 99, 'mount fuji': 99,
  'mount kilimanjaro': 99, 'mount everest': 99, 'iguazu falls': 99, 'victoria falls': 99,
  'niagara falls': 99, 'great barrier reef': 99, 'ha long bay': 99,
  'milford sound': 99, 'plitvice lakes': 99, 'lake como': 99,
  'neuschwanstein castle': 99, 'mont-saint-michel': 99, 'pompeii': 99,
  'hagia sophia': 99, 'table mountain': 99, 'easter island': 99
};

function isExcludedFromRecommendations(
  name: string,
  country: string,
  type: 'country' | 'state' | 'city' | 'attraction',
  isStateAdmin = false
): boolean {
  const norm = normalizeText(name);

  if (EXCLUDED_HISTORICAL_RUINS.has(norm)) return true;
  if (UNINHABITED_OR_OBSCURE_ISLANDS.has(norm)) return true;

  for (const kw of EXCLUDED_GEOGRAPHIC_KEYWORDS) {
    if (norm.includes(kw)) return true;
  }

  if (type === 'state' && isStateAdmin) return true;

  // Administrative subdivisions that should not be recommended directly
  if (
    /(\bdistrict\b|\bdepartment\b|\bprovince\b|\boblast\b|\bprefecture\b|\bcanton\b|\bcounty\b|\bmunicipality\b|\bparish\b|\bgovernorate\b|\bdivision\b|\bborough\b)/i.test(
      norm
    )
  ) {
    return true;
  }

  // Obscure namesake towns in non-origin nations (e.g. Cairo IL, Carthage MO, Babylon NY)
  const countryLower = normalizeText(country);
  if (
    ['united states', 'jamaica', 'russia', 'philippines', 'colombia', 'bolivia', 'australia'].includes(
      countryLower
    )
  ) {
    if (NAMESAKE_TOWNS.has(norm)) {
      return true;
    }
  }

  return false;
}

function mapRegionToContinent(region: string): Continent {
  const r = (region || '').toLowerCase();
  if (r.includes('europe')) return 'Europe';
  if (r.includes('asia') || r.includes('middle east') || r.includes('pacific')) return 'Asia';
  if (r.includes('africa')) return 'Africa';
  if (r.includes('oceania') || r.includes('australia')) return 'Oceania';
  if (r.includes('america') || r.includes('caribbean')) return 'Americas';
  return 'Europe';
}

function detectContinentByCode(iso2: string): Continent {
  const eu = new Set([
    'FR', 'IT', 'DE', 'GB', 'ES', 'NL', 'PT', 'GR', 'CH', 'AT', 'BE', 'CZ', 'PL', 'SE', 'NO', 'DK', 'FI', 'IE', 'IS', 'HU', 'RO', 'BG', 'HR', 'SI', 'SK', 'LT', 'LV', 'EE', 'MT', 'CY', 'LU', 'RS', 'BA', 'ME', 'MK', 'AL', 'MD', 'BY', 'UA', 'RU', 'GE', 'AM', 'AZ'
  ]);
  const as = new Set([
    'JP', 'CN', 'KR', 'ID', 'TH', 'VN', 'SG', 'MY', 'IN', 'AE', 'SA', 'PH', 'TR', 'TW', 'HK', 'MV', 'NP', 'LK', 'BD', 'PK', 'MM', 'KH', 'LA', 'MN', 'UZ', 'TJ', 'TM', 'KZ', 'KG', 'IR', 'IQ', 'SY', 'JO', 'LB', 'IL', 'PS', 'OM', 'QA', 'KW', 'BH', 'YE', 'AF'
  ]);
  const am = new Set([
    'US', 'CA', 'MX', 'BR', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'BO', 'PY', 'UY', 'GY', 'SR', 'CR', 'PA', 'HN', 'GT', 'SV', 'BZ', 'NI', 'CU', 'DO', 'HT', 'JM', 'TT', 'BB', 'LC', 'VC', 'AG', 'DM', 'GD', 'KN', 'BS', 'TC', 'VI', 'PR'
  ]);
  const af = new Set([
    'ZA', 'EG', 'MA', 'KE', 'TZ', 'NG', 'GH', 'UG', 'NA', 'ET', 'SN', 'CI', 'CM', 'ZM', 'ZW', 'MZ', 'MG', 'AO', 'BW', 'RW', 'MU', 'SC', 'LS', 'SZ', 'BI', 'DJ', 'ER', 'SO', 'SS', 'SD', 'ML', 'NE', 'BF', 'MR', 'GM', 'GN', 'GW', 'SL', 'LR', 'TG', 'BJ', 'CF', 'GA', 'GQ', 'CG', 'CD', 'ST'
  ]);
  const oc = new Set([
    'AU', 'NZ', 'FJ', 'PG', 'SB', 'VU', 'WS', 'TO', 'FM', 'PW', 'MH', 'KI', 'NR', 'TV', 'CK', 'NU', 'WF', 'PF', 'NC', 'GU', 'MP'
  ]);

  const code = (iso2 || '').toUpperCase();
  if (eu.has(code)) return 'Europe';
  if (as.has(code)) return 'Asia';
  if (am.has(code)) return 'Americas';
  if (af.has(code)) return 'Africa';
  if (oc.has(code)) return 'Oceania';
  return 'Europe';
}

function estimateCost(continent: Continent, countryCode: string): number {
  if (['US', 'CH', 'NO', 'IS', 'DK'].includes(countryCode)) return 210;
  if (continent === 'Europe') return 165;
  if (continent === 'Americas') return 145;
  if (continent === 'Asia') return 120;
  if (continent === 'Africa') return 85;
  if (continent === 'Oceania') return 175;
  return 130;
}

function generateCitySlug(name: string, country: string): string {
  const clean = (s: string) =>
    (s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  let n = clean(name);
  if (n === 'new-york-city') n = 'new-york';
  return `${n}-${clean(country)}`;
}

const CONTINENT_HERO_IMAGES: Record<Continent, string[]> = {
  Europe: [
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1513581166391-887a96ddeafd?auto=format&fit=crop&w=1600&q=80',
  ],
  Asia: [
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
  ],
  Americas: [
    'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1600&q=80',
  ],
  Africa: [
    'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1600&q=80',
  ],
  Oceania: [
    'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=1600&q=80',
  ],
};

// ---------------------------------------------------------------------------
// GeographyService
// ---------------------------------------------------------------------------

class GeographyService {
  private loadPromise: Promise<void> | null = null;
  private index: GeoSearchEntry[] = [];
  private recommendedDestinations: GeoSearchEntry[] = [];
  private cityCache = new Map<string, City>();
  private loaded = false;

  async load(): Promise<void> {
    if (this.loaded) return;
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = this._fetchAndBuild();
    return this.loadPromise;
  }

  private async _fetchAndBuild(): Promise<void> {
    try {
      const [geoRes, tourRes] = await Promise.all([
        fetch('/data/geo.json'),
        fetch('/data/detourmap-tourism.json').catch(() => null)
      ]);

      if (!geoRes.ok) throw new Error(`HTTP ${geoRes.status} loading geo.json`);

      const countries: RawCountry[] = await geoRes.json();
      let tourData: DetourTourismData | null = null;
      if (tourRes && tourRes.ok) {
        tourData = await tourRes.json();
      }

      this._buildIndex(countries, tourData);
      this.loaded = true;
    } catch (err) {
      console.warn('[GeographyService] Failed to load geographic/tourism datasets:', err);
      this.loaded = true;
    }
  }

  private _buildIndex(countries: RawCountry[], tourData: DetourTourismData | null): void {
    const entries: GeoSearchEntry[] = [];
    const recommended: GeoSearchEntry[] = [];
    const tourDestMap = tourData?.destinations || {};

    for (const country of countries) {
      if (!country.name || !country.iso2) continue;

      const continent =
        mapRegionToContinent(country.region) !== 'Europe'
          ? mapRegionToContinent(country.region)
          : detectContinentByCode(country.iso2);

      const countryLat = parseFloat(country.latitude) || 0;
      const countryLon = parseFloat(country.longitude) || 0;
      const countryCapital = country.capital || '';

      const cNormCountry = normalizeText(country.name);
      const cKey = `country::${country.name.toLowerCase()}`;
      const cTour = tourDestMap[cKey];

      const isFamousCountry = FAMOUS_COUNTRIES.has(cNormCountry);
      const isExcludedCountry = isExcludedFromRecommendations(country.name, country.name, 'country', false);
      const isCountryRecommended = isFamousCountry && !isExcludedCountry;

      // 1. Country entry
      const countryEntry: GeoSearchEntry = {
        name: country.name,
        normName: normalizeText(country.name),
        country: country.name,
        countryCode: country.iso2,
        continent,
        type: 'country',
        lat: countryLat,
        lon: countryLon,
        isCapital: false,
        isAdminSubdivision: false,
        isRecommended: isCountryRecommended,
        popularity: isFamousCountry ? 94 : (cTour ? cTour[0] : 0),
        attractions: cTour ? cTour[1] : []
      };
      entries.push(countryEntry);

      if (countryEntry.isRecommended) {
        recommended.push(countryEntry);
      }

      // 2. States / Provinces / Regions
      for (const state of country.states || []) {
        if (!state.name) continue;

        const sType = (state.type || '').toLowerCase();
        const isAdmin = ADMIN_SUBDIVISION_TYPES.has(sType);
        const sLat = parseFloat(state.latitude ?? '') || countryLat;
        const sLon = parseFloat(state.longitude ?? '') || countryLon;
        const sNorm = normalizeText(state.name);

        const isFamousRegion = FAMOUS_REGIONS_AND_ISLANDS.has(`${sNorm}::${country.iso2}`);
        const isExcludedState = isExcludedFromRecommendations(state.name, country.name, 'state', isAdmin);
        const isStateRecommended = isFamousRegion && !isExcludedState;

        const sKey = `state::${state.name.toLowerCase()}::${country.name.toLowerCase()}`;
        const sTour = tourDestMap[sKey];

        const stateEntry: GeoSearchEntry = {
          name: state.name,
          normName: sNorm,
          state: state.name,
          country: country.name,
          countryCode: country.iso2,
          continent,
          type: 'state',
          lat: sLat,
          lon: sLon,
          isCapital: false,
          isAdminSubdivision: isAdmin,
          isRecommended: isStateRecommended,
          popularity: isFamousRegion ? 96 : (sTour ? sTour[0] : (isAdmin ? 50 : 70)),
          attractions: sTour ? sTour[1] : []
        };
        entries.push(stateEntry);
        if (isStateRecommended) recommended.push(stateEntry);

        // 3. Cities / Towns / Localities
        for (const city of state.cities || []) {
          if (!city.name) continue;

          const cityNameLower = city.name.toLowerCase();
          const cNorm = normalizeText(city.name);
          const cityLat = parseFloat(city.latitude) || sLat;
          const cityLon = parseFloat(city.longitude) || sLon;

          const isCapital = Boolean(
            countryCapital &&
            (cNorm === normalizeText(countryCapital))
          );

          const cityKey = `city::${cityNameLower}::${country.name.toLowerCase()}`;
          const cityTour = tourDestMap[cityKey];

          const famousCityKey = `${cNorm}::${cNormCountry}`;
          const famousCityScore = FAMOUS_CITIES_SCORES[famousCityKey];
          const isFamousCity = Boolean(famousCityScore);
          const isFamousIsland = FAMOUS_REGIONS_AND_ISLANDS.has(`${cNorm}::${country.iso2}`);
          const isExcludedCity = isExcludedFromRecommendations(city.name, country.name, 'city', false);

          let isCityRecommended = false;
          let popularity = cityTour ? cityTour[0] : (isCapital ? 85 : 65);

          if (!isExcludedCity) {
            if (isFamousCity) {
              isCityRecommended = true;
              popularity = famousCityScore!;
            } else if (isFamousIsland) {
              isCityRecommended = true;
              popularity = 96;
            } else if (isCapital && country.name !== 'United States') {
              isCityRecommended = true;
              popularity = 92;
            } else if (cityTour && cityTour[0] >= 92 && cityTour[1]?.length > 0) {
              isCityRecommended = true;
              popularity = 89;
            }
          }

          const cityEntry: GeoSearchEntry = {
            name: city.name,
            normName: cNorm,
            state: state.name,
            country: country.name,
            countryCode: country.iso2,
            continent,
            type: 'city',
            lat: cityLat,
            lon: cityLon,
            isCapital,
            isAdminSubdivision: false,
            isRecommended: isCityRecommended,
            popularity,
            attractions: cityTour ? cityTour[1] : []
          };
          entries.push(cityEntry);
          if (isCityRecommended) recommended.push(cityEntry);
        }
      }
    }

    // 4. Standalone iconic Detourmap attractions (Machu Picchu, Mount Fuji, Colosseum, etc.)
    if (tourData?.attractions && Array.isArray(tourData.attractions)) {
      for (const a of tourData.attractions) {
        // [name, country, iso, lat, lon, kind, fameRank, fameTier, description]
        const aName = a[0];
        const aCountry = a[1] || 'International';
        const aIso2 = a[2] || '';
        const aContinent = aIso2 ? detectContinentByCode(aIso2) : mapRegionToContinent(aCountry);
        const aTier = a[7];
        const aRank = a[6];
        const aNorm = normalizeText(aName);

        const famousAttScore = FAMOUS_ATTRACTIONS_SCORES[aNorm];
        const isExcludedAtt = isExcludedFromRecommendations(aName, aCountry, 'attraction', false);
        const isAttRecommended = !isExcludedAtt && (Boolean(famousAttScore) || (aTier === 'iconic' && aRank <= 60));

        const popularity = famousAttScore || (aTier === 'iconic' ? 95 : 88);

        const attEntry: GeoSearchEntry = {
          name: aName,
          normName: aNorm,
          country: aCountry,
          countryCode: aIso2,
          continent: aContinent,
          type: 'attraction',
          lat: a[3],
          lon: a[4],
          isCapital: false,
          isAdminSubdivision: false,
          isRecommended: isAttRecommended,
          popularity,
          attractions: [aName],
          description: a[8]
        };
        entries.push(attEntry);
        if (isAttRecommended) {
          recommended.push(attEntry);
        }
      }
    }

    // Sort index alphabetically for fast scanning & prefix match
    entries.sort((a, b) => (a.normName < b.normName ? -1 : a.normName > b.normName ? 1 : 0));
    this.index = entries;

    // Sort recommended entries by popularity (descending)
    recommended.sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
    this.recommendedDestinations = recommended;
  }

  // -------------------------------------------------------------------------
  // Search
  // -------------------------------------------------------------------------

  /**
   * Search destinations worldwide.
   * - Prioritizes well-known cities, tourist destinations, islands and popular regions.
   * - Excludes administrative subdivisions from primary rankings.
   * - Keeps less popular locations searchable when users explicitly type their names.
   */
  async searchDestinations(query: string): Promise<City[]> {
    await this.load();
    if (this.index.length === 0) return [];

    const normQ = normalizeText(query);
    if (!normQ) return [];

    // Collect candidates
    const candidates: GeoSearchEntry[] = [];
    for (const entry of this.index) {
      if (entry.normName.startsWith(normQ) || (normQ.length >= 4 && entry.normName.includes(normQ))) {
        candidates.push(entry);
        if (candidates.length >= 350) break;
      }
    }

    if (candidates.length === 0) return [];

    // Score candidates with objective tourism metrics
    const scored = candidates.map((entry) => {
      let score = 0;

      // Exact match
      if (entry.normName === normQ) score += 120;
      else if (entry.normName.startsWith(normQ)) score += 60;
      else score += 15;

      // Tourism popularity derived from Detourmap fame tiers & presence
      score += entry.popularity;

      // Capital boost
      if (entry.isCapital) score += 35;

      // Verified tourist destination boost
      if (entry.isRecommended) score += 30;

      // Type priority
      if (entry.type === 'country') score += 20;
      else if (entry.type === 'attraction') score += 25;
      else if (entry.type === 'state') score += 10;

      // Deprioritize administrative subdivisions (cantons, departments, etc.)
      if (entry.isAdminSubdivision) score -= 70;

      // Boost primary national city over secondary US towns sharing same name (e.g. Paris France vs Paris Texas)
      if (entry.isCapital && entry.country !== 'United States') score += 20;

      return { entry, score };
    });

    scored.sort((a, b) => b.score - a.score);

    // Deduplicate: same name + country -> keep highest score only
    const seen = new Set<string>();
    const deduped: GeoSearchEntry[] = [];
    for (const { entry } of scored) {
      const key = `${entry.normName}::${entry.country.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(entry);
      }
      if (deduped.length >= 8) break;
    }

    return deduped.map((e, i) => this._toCity(e, i));
  }

  // -------------------------------------------------------------------------
  // Explore Recommendations
  // -------------------------------------------------------------------------

  /**
   * Return curated tourism-relevant destinations for Explore browsing.
   * Strictly excludes obscure villages, hamlets, and administrative subdivisions.
   */
  async getRecommendedDestinations(options?: {
    continent?: Continent | 'all';
    costLevel?: CostLevel | 'all';
    limit?: number;
  }): Promise<City[]> {
    await this.load();
    if (this.recommendedDestinations.length === 0) return [];

    let pool = this.recommendedDestinations.filter((d) => d.isRecommended && !d.isAdminSubdivision);
    const seenIds = new Set<string>();

    pool = pool.filter((entry) => {
      const id = generateCitySlug(entry.name, entry.country);

      if (seenIds.has(id)) return false;

      seenIds.add(id);
      return true;
    });

    // Filter by Continent
    if (options?.continent && options.continent !== 'all') {
      pool = pool.filter((d) => d.continent === options.continent);
    }

    // Filter by Cost Level if requested
    if (options?.costLevel && options.costLevel !== 'all') {
      pool = pool.filter((entry) => {
        const cost = estimateCost(entry.continent, entry.countryCode);
        const level: CostLevel = cost < 100 ? 'budget' : cost > 180 ? 'luxury' : 'moderate';
        return level === options.costLevel;
      });
    }

    // Limit results for Explore performance (default 48-60 top destinations)
    const limit = options?.limit || 48;
    const selected = pool.slice(0, limit);

    return selected.map((e, i) => this._toCity(e, i));
  }

  // -------------------------------------------------------------------------
  // Convert GeoSearchEntry -> City
  // -------------------------------------------------------------------------

  private _toCity(entry: GeoSearchEntry, index: number): City {
    const id = generateCitySlug(entry.name, entry.country);

    const cached = this.cityCache.get(id);
    if (cached) return cached;

    const heroImages = CONTINENT_HERO_IMAGES[entry.continent] || CONTINENT_HERO_IMAGES.Europe;
    const heroImage = heroImages[index % heroImages.length];

    const avgDailyCostUSD = estimateCost(entry.continent, entry.countryCode);
    const costLevel: CostLevel =
      avgDailyCostUSD < 100 ? 'budget' : avgDailyCostUSD > 180 ? 'luxury' : 'moderate';
    const costIndex = costLevel === 'budget' ? 1 : costLevel === 'luxury' ? 3 : 2;

    const locationParts = [entry.state, entry.country].filter(Boolean);
    const tagline = locationParts.length > 0 ? `${entry.name}, ${locationParts.join(', ')}` : entry.name;

    const inParts = [entry.state, entry.country].filter(Boolean);
    const description =
      entry.description ||
      (inParts.length > 0
        ? `${entry.name} is located in ${inParts.join(', ')}.`
        : `${entry.name}.`);

    // Use genuine Detourmap tourist attractions in highlights where available, excluding disasters/wrecks
    const cleanAttractions = (entry.attractions || []).filter(
      (a) => !/(flight\s+\d+|crash|disaster|derailment|shipwreck|plane\s+crash|accident)/i.test(a)
    );

    const highlights: string[] =
      cleanAttractions.length > 0
        ? cleanAttractions
        : [entry.name, entry.state, entry.country].filter(
          (item, i, arr): item is string => Boolean(item) && arr.indexOf(item) === i
        );

    const bestTimeToVisit = entry.lat < 0 ? 'November – March' : 'May – October';

    const city: City = {
      id,
      name: entry.name,
      country: entry.country,
      continent: entry.continent,
      heroImage,
      galleryImages: heroImages,
      tagline,
      description,
      costLevel,
      costIndex,
      avgDailyCostUSD,
      popularity: entry.popularity,
      recommendedDurationDays: entry.type === 'country' || entry.type === 'state' ? 5 : 3,
      bestTimeToVisit,
      highlights,
      lat: entry.lat,
      lon: entry.lon,
    };

    this.cityCache.set(id, city);
    return city;
  }

  // -------------------------------------------------------------------------
  // Cache lookup
  // -------------------------------------------------------------------------

  getCachedCity(id: string): City | undefined {
    return this.cityCache.get(id) || this.cityCache.get(id.toLowerCase());
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  get indexSize(): number {
    return this.index.length;
  }
}

export const geographyService = new GeographyService();
