/* All quiz data lives in quiz data JSON files (e.g. history.json, sports.json) */

/* ============================================================
   WHEN EACH QUIZ WAS ADDED
   Every time you add a quiz, add a line here: its screen id and
   the date you publish it, as 'YYYY-MM-DD'. This includes Category
   Connectors and state/province showcase quizzes. It gives the quiz:
     - a "New" banner on its home-page card for 3 days
       (the date added and the 2 days after)
     - no place in the Daily Blitz until the day after that date,
       so today's Blitz doesn't change
   Quizzes not listed count as old.
   ============================================================ */
const QUIZ_ADDED_DATES = {
  'nameconstellation': '2026-12-27',
  'profitable': '2026-12-27',
  'tickers': '2026-12-28',
  'animalhabitats': '2026-12-28',
  'lineup': '2026-12-29',
  'spacefacts': '2026-12-31',
  'beginnings': '2026-12-31'
};
const {
  COUNTRIES,
  COUNTRY_ALIASES,
  COUNTRY_FLAG_CODES,
  WORLD_POPULATION_RANKING,
  STATES,
  WORLD_CAPITALS,
  STATE_CAPITALS,
  STATE_POPULATION_RANKING,
  CANADA_PROVINCES,
  CANADA_PROVINCE_CAPITALS,
  CANADA_PROVINCE_CODES,
  CANADA_POPULATION_RANKING,
  CONTINENTS,
  CONTINENT_HIGHEST_MOUNTAINS,
  RIVER_RANKING,
  RIVER_CONTINENTS,
  RIVER_ALIASES,
  OCEANS,
  OCEAN_ALIASES,
  ISLAND_RANKING,
  ISLAND_CONTINENTS,
  ISLAND_ALIASES,
  FAMOUS_WATERFALLS,
  PRESIDENTS_TERMS,
  PRESIDENT_ALIASES,
  PM_TERMS,
  PM_ALIASES,
  ENGLISH_MONARCH_TERMS,
  ENGLISH_MONARCH_ALIASES,
  ROMAN_EMPEROR_TERMS,
  ROMAN_EMPEROR_CLUES,
  ANCIENT_EGYPT_QUIZ,
  ANCIENT_GREECE_MAP,
  CHINESE_DYNASTY_TERMS,
  CHINESE_DYNASTY_ALIASES,
  ALASKA_TRIVIA,
  ARIZONA_TRIVIA,
  NEW_YORK_TRIVIA,
  MINNESOTA_TRIVIA,
  MAINE_TRIVIA,
  MARYLAND_TRIVIA,
  DELAWARE_TRIVIA,
  CONNECTICUT_TRIVIA,
  CALIFORNIA_TRIVIA,
  ALBERTA_TRIVIA,
  ONTARIO_TRIVIA,
  NEW_BRUNSWICK_TRIVIA,
  YUKON_TRIVIA,
  QUEBEC_TRIVIA,
  NBA_TEAMS,
  NBA_TEAM_ALIASES,
  NFL_TEAMS,
  NFL_TEAM_ALIASES,
  NHL_TEAMS,
  NHL_TEAM_ALIASES,
  MLB_TEAMS,
  MLB_TEAM_ALIASES,
  NBA_BONUS_TEAMS,
  NFL_BONUS_TEAMS,
  NHL_BONUS_TEAMS,
  MLB_BONUS_TEAMS,
  CHESS_CHAMPION_TERMS,
  CHESS_CHAMPION_FLAGS,
  CHESS_CHAMPION_ALIASES,
  CHESS_RECORDS_QUIZ,
  FAMOUS_CHESS_GAMES,
  FAMOUS_CHESS_GAMES_2,
  FAMOUS_CHESS_GAMES_3,
  FAMOUS_CHESS_GAMES_4,
  BIG4_TEAM_REGIONS,
  BIG4_BONUS_REGIONS,
  BIG4_REGION_NOTES,
  REAL_TEAM_QUIZ,
  ELEMENTS,
  ELEMENT_NAMES,
  ELEMENT_HINTS,
  ELEMOJI_PUZZLES,
  PLANETS,
  PLANET_BONUS,
  JUPITER_MOONS,
  JUPITER_MOON_HINTS,
  LARGEST_MOONS,
  CACTI,
  LARGEST_ANIMALS_TRIVIA,
  RECORD_PLANTS_TRIVIA,
  FASTEST_ANIMALS_QUIZ,
  SPACE_FACTS_QUIZ,
  ANIMAL_PUZZLES,
  ANIMAL_HABITATS,
  CONNECTORS_QUIZZES,
  AIR_TRAVEL_QUIZ,
  AIRPORT_CODES_QUIZ,
  FAMOUS_AIRPORTS_QUIZ,
  EXTREME_REGIONS,
  ANCIENT_AMERICAS_TRIVIA,
  ANCIENT_WONDERS,
  GUESS_THE_DECADE_QUIZ,
  MODERN_INVENTIONS_TRIVIA,
  WW2_BATTLES_QUIZ,
  NYC_TALLEST_BUILDINGS,
  WORLD_TALLEST_BUILDINGS,
  WORLD_TALLEST_BONUS,
  SURPRISING_SKYSCRAPER_FACTS_QUIZ,
  MOST_PROFITABLE_COMPANIES,
  MOST_PROFITABLE_BONUS,
  TICKER_SYMBOL_QUIZ
} = QUIZ_DATA;

const RIVER_LOOKUP = {};
const RIVER_NAMES = RIVER_RANKING.map(([name]) => name);
const RIVER_LENGTHS = Object.fromEntries(RIVER_RANKING);
RIVER_NAMES.forEach(name => { RIVER_LOOKUP[normalize(name)] = name; });
Object.keys(RIVER_ALIASES).forEach(k => { RIVER_LOOKUP[normalize(k)] = RIVER_ALIASES[k]; });
const OCEAN_LOOKUP = {};
OCEANS.forEach(name => { OCEAN_LOOKUP[normalize(name)] = name; });
Object.keys(OCEAN_ALIASES).forEach(k => { OCEAN_LOOKUP[normalize(k)] = OCEAN_ALIASES[k]; });
const PRESIDENT_NAMES = [...new Set(PRESIDENTS_TERMS.map(t => t[0]))];
const PRESIDENT_LOOKUP = {};
// Safety net: every canonical name resolves to itself even if a manual
// alias above were ever missing.
PRESIDENT_NAMES.forEach(name => { PRESIDENT_LOOKUP[normalize(name)] = [name]; });
Object.keys(PRESIDENT_ALIASES).forEach(k => { PRESIDENT_LOOKUP[normalize(k)] = PRESIDENT_ALIASES[k]; });
const PM_NAMES = [...new Set(PM_TERMS.map(t => t[0]))];
const PM_LOOKUP = {};
PM_NAMES.forEach(name => { PM_LOOKUP[normalize(name)] = [name]; });
Object.keys(PM_ALIASES).forEach(k => { PM_LOOKUP[normalize(k)] = PM_ALIASES[k]; });

const ENGLISH_MONARCH_NAMES = [...new Set(ENGLISH_MONARCH_TERMS.map(t => t[0]))];
const ENGLISH_MONARCH_LOOKUP = {};
ENGLISH_MONARCH_NAMES.forEach(name => { ENGLISH_MONARCH_LOOKUP[normalize(name)] = [name]; });
Object.keys(ENGLISH_MONARCH_ALIASES).forEach(k => { ENGLISH_MONARCH_LOOKUP[normalize(k)] = ENGLISH_MONARCH_ALIASES[k]; });

const ROMAN_EMPEROR_NAMES = [...new Set(ROMAN_EMPEROR_TERMS.map(t => t[0]))];

const CHINESE_DYNASTY_NAMES = [...new Set(CHINESE_DYNASTY_TERMS.map(t => t[0]))];
const CHINESE_DYNASTY_LOOKUP = {};
CHINESE_DYNASTY_NAMES.forEach(name => { CHINESE_DYNASTY_LOOKUP[normalize(name)] = [name]; });
Object.keys(CHINESE_DYNASTY_ALIASES).forEach(k => { CHINESE_DYNASTY_LOOKUP[normalize(k)] = CHINESE_DYNASTY_ALIASES[k]; });

const COUNTRY_LOOKUP = {};
COUNTRIES.forEach(c => { COUNTRY_LOOKUP[normalize(c)] = c; });
Object.keys(COUNTRY_ALIASES).forEach(k => {
  if (COUNTRY_ALIASES[k] !== null) COUNTRY_LOOKUP[normalize(k)] = COUNTRY_ALIASES[k];
});

const STATE_LOOKUP = {};
STATES.forEach(([name, abbr]) => {
  STATE_LOOKUP[normalize(name)] = name;
});

const CANADA_PROVINCE_LOOKUP = {};
CANADA_PROVINCES.forEach(name => {
  CANADA_PROVINCE_LOOKUP[normalize(name)] = name;
});
CANADA_PROVINCE_LOOKUP[normalize("BC")] = "British Columbia";
CANADA_PROVINCE_LOOKUP[normalize("PEI")] = "Prince Edward Island";
CANADA_PROVINCE_LOOKUP[normalize("Newfoundland")] = "Newfoundland and Labrador";
CANADA_PROVINCE_LOOKUP[normalize("NWT")] = "Northwest Territories";

/* ============================================================
  GEOGRAPHY
============================================================ */
const countriesGame = new FreeRecallGame({
  id: 'countries',
  title: 'Countries of the World',
  items: COUNTRIES,
  lookup: COUNTRY_LOOKUP,
  duration: 20*60,
  finalTitle: 'Full roll — all 193 UN member states',
  rulesHTML: `
    &middot; Every UN member state counts once — 193 total<br>
    &middot; Common nicknames and abbreviations are accepted<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const statesGame = new FreeRecallGame({
  id: 'states',
  title: 'US States',
  items: STATES.map(s => s[0]),
  lookup: STATE_LOOKUP,
  duration: 10*60,
  finalTitle: 'Full roll — all 50 US states',
  rulesHTML: `
    &middot; Every US state counts once — 50 total<br>
    &middot; Type the full state name — abbreviations don't count here<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const abbrQuiz = new PromptQuiz({
  id: 'abbr',
  pairs: STATES.map(([name, abbr]) => ({ prompt: name, answer: abbr })),
  duration: 8*60,
  mode: 'short',
  maxLength: 2,
  promptLabel: "what's the abbreviation for",
  finalRollLabel: 'Full roll — all 50 states',
  rulesHTML: `
    &middot; States appear one at a time in random order — 50 total<br>
    &middot; Type the two-letter postal abbreviation for each<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const worldCapitalsQuiz = new PromptQuiz({
  id: 'worldcap',
  pairs: COUNTRIES.map(name => ({
    prompt: name,
    answer: WORLD_CAPITALS[name].answer,
    aliases: WORLD_CAPITALS[name].aliases || []
  })),
  duration: 25*60,
  mode: 'text',
  promptLabel: "what's the capital of",
  finalRollLabel: 'Full roll — all 193 countries',
  rulesHTML: `
    &middot; Countries appear one at a time in random order — 193 total<br>
    &middot; Type the capital city for each<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const COUNTRY_ALIASES_BY_NAME = {};
Object.keys(COUNTRY_ALIASES).forEach(alias => {
  const canonical = COUNTRY_ALIASES[alias];
  if (!canonical) return; // null entries (e.g. Taiwan, Kosovo) aren't UN member states
  (COUNTRY_ALIASES_BY_NAME[canonical] = COUNTRY_ALIASES_BY_NAME[canonical] || []).push(alias);
});

const flagsQuiz = new PromptQuiz({
  id: 'flags',
  pairs: COUNTRIES.map(name => ({
    prompt: `https://flagcdn.com/w320/${COUNTRY_FLAG_CODES[name]}.png`,
    answer: name,
    aliases: COUNTRY_ALIASES_BY_NAME[name] || []
  })),
  duration: 25*60,
  mode: 'flag',
  promptLabel: "guess the country from its flag",
  finalRollLabel: 'Full roll — all 193 countries',
  rulesHTML: `
    &middot; Flags appear one at a time in random order — 193 total (Source: https://flagpedia.net)<br>
    &middot; Type the country name — common nicknames and abbreviations are accepted<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

// normalize() already drops periods, so "St. Paul" and "st paul" both match.
const STATE_CAPITAL_ALIASES = {
  'Minnesota': ['St Paul']
};

const stateCapitalsQuiz = new PromptQuiz({
  id: 'statecap',
  pairs: STATES.map(([name]) => ({
    prompt: name,
    answer: STATE_CAPITALS[name],
    aliases: STATE_CAPITAL_ALIASES[name] || []
  })),
  duration: 15*60,
  mode: 'text',
  promptLabel: "what's the capital of",
  finalRollLabel: 'Full roll — all 50 states',
  rulesHTML: `
    &middot; States appear one at a time in random order — 50 total<br>
    &middot; Type the capital city for each<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const canadianProvincesGame = new FreeRecallGame({
  id: 'provinces',
  title: 'Canadian Provinces',
  items: CANADA_PROVINCES,
  lookup: CANADA_PROVINCE_LOOKUP,
  duration: 5*60,
  finalTitle: 'Full roll — all 10 provinces and 3 territories',
  rulesHTML: `
    &middot; Every Canadian province and territory counts once — 13 total<br>
    &middot; Type the full name — common short forms are accepted<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const provinceCapitalsQuiz = new PromptQuiz({
  id: 'provincecap',
  pairs: CANADA_PROVINCES.map(name => ({
    prompt: name,
    answer: CANADA_PROVINCE_CAPITALS[name].answer,
    aliases: CANADA_PROVINCE_CAPITALS[name].aliases || []
  })),
  duration: 8*60,
  mode: 'text',
  promptLabel: "what's the capital of",
  finalRollLabel: 'Full roll — all 13 provinces and territories',
  rulesHTML: `
    &middot; Provinces and territories appear one at a time in random order — 13 total<br>
    &middot; Type the capital city for each<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});
// Older postal codes still accepted as correct answers (province -> [codes]).
const PROVINCE_CODE_ALIASES = {
  'Newfoundland and Labrador': ['NF'],
  'Quebec': ['PQ']
};

const provinceCodesQuiz = new PromptQuiz({
  id: 'provabbr',
  pairs: CANADA_PROVINCE_CODES.map(([name, code]) => ({
    prompt: name,
    answer: code,
    aliases: PROVINCE_CODE_ALIASES[name] || []
  })),
  duration: 4*60,
  mode: 'short',
  maxLength: 2,
  promptLabel: "what's the postal code for",
  finalRollLabel: 'Full roll — all 13 provinces and territories',
  rulesHTML: `
    &middot; Provinces and territories appear one at a time in random order — 13 total<br>
    &middot; Type the two-letter postal code for each<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const populationMinefield = new MinefieldQuiz({
  id: 'popmine',
  items: STATE_POPULATION_RANKING,
  lookup: STATE_LOOKUP,
  itemNoun: 'state',
  itemNounPlural: 'states',
  startHint: 'most populous',
  metricLabel: 'population',
  rulesHTML: `
    &middot; Name all 50 US states in order from most to least populous<br>
    &middot; One wrong guess — including a right state in the wrong order — ends the round immediately<br>
    &middot; Each correct guess shows that state's population, rounded to the nearest million<br>
    &middot; No clock here — just don't miss
  `
});

const worldPopulationMinefield = new MinefieldQuiz({
  id: 'worldpopmine',
  items: WORLD_POPULATION_RANKING,
  lookup: COUNTRY_LOOKUP,
  fmtPop: fmtPopWorld,
  itemNoun: 'country',
  itemNounPlural: 'countries',
  startHint: 'most populous',
  metricLabel: 'population',
  rulesHTML: `
    &middot; Name the 50 most populous countries in order from most to least populous<br>
    &middot; One wrong guess — including a right country in the wrong order — ends the round immediately<br>
    &middot; Each correct guess shows that country's population<br>
    &middot; No clock here — just don't miss
  `
});

const provincePopulationMinefield = new MinefieldQuiz({
  id: 'provpopmine',
  items: CANADA_POPULATION_RANKING,
  lookup: CANADA_PROVINCE_LOOKUP,
  fmtPop: fmtPopCA,
  itemNoun: 'province or territory',
  itemNounPlural: 'provinces and territories',
  startHint: 'most populous',
  metricLabel: 'population',
  rulesHTML: `
    &middot; Name all 10 provinces and 3 territories in order from most to least populous<br>
    &middot; One wrong guess — including a right one in the wrong order — ends the round immediately<br>
    &middot; Each correct guess shows that province or territory's population<br>
    &middot; No clock here — just don't miss
  `
});

const mountainsByContinentQuiz = new PromptQuiz({
  id: 'mountaincont',
  pairs: CONTINENTS.map(name => ({
    prompt: name,
    answer: CONTINENT_HIGHEST_MOUNTAINS[name].answer,
    aliases: CONTINENT_HIGHEST_MOUNTAINS[name].aliases || []
  })),
  duration: 5*60,
  mode: 'text',
  promptLabel: "what's the highest mountain in",
  finalRollLabel: 'Full roll — all 7 continents',
  rulesHTML: `
    &middot; Continents appear one at a time in random order — 7 total<br>
    &middot; Type that continent's highest mountain<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const riverGame = new FreeRecallGame({
  id: 'rivermine',
  title: 'Name the Longest Rivers',
  items: RIVER_NAMES,
  lookup: RIVER_LOOKUP,
  duration: 5*60,
  preserveOrder: true,
  itemDetail: name => `${RIVER_CONTINENTS[name]} &middot; ${fmtLen(RIVER_LENGTHS[name])}`,
  finalTitle: 'Full ranking — the 15 longest rivers, by length',
  rulesHTML: `
    &middot; Name the world's 15 longest rivers (or river systems) — any order<br>
    &middot; Common alternate names are accepted<br>
    &middot; When time expires, the full ranking is revealed with each river's continent and length
  `
});

const oceansGame = new FreeRecallGame({
  id: 'oceans',
  title: 'Name the Oceans',
  items: OCEANS,
  lookup: OCEAN_LOOKUP,
  duration: 1*60,
  finalTitle: 'Full roll — all 5 oceans',
  rulesHTML: `
    &middot; Every ocean counts once — 5 total<br>
    &middot; Common short forms are accepted<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const ISLAND_LOOKUP = {};
const ISLAND_NAMES = ISLAND_RANKING.map(([name]) => name);
const ISLAND_AREAS = Object.fromEntries(ISLAND_RANKING);
ISLAND_NAMES.forEach(name => { ISLAND_LOOKUP[normalize(name)] = name; });
Object.keys(ISLAND_ALIASES).forEach(k => { ISLAND_LOOKUP[normalize(k)] = ISLAND_ALIASES[k]; });

const islandGame = new FreeRecallGame({
  id: 'islandmine',
  title: 'Name the Largest Islands',
  items: ISLAND_NAMES,
  lookup: ISLAND_LOOKUP,
  duration: 5*60,
  preserveOrder: true,
  itemDetail: name => `${ISLAND_CONTINENTS[name]} &middot; ${ISLAND_AREAS[name].toLocaleString('en-US')} km&sup2;`,
  finalTitle: 'Full ranking — the 15 largest islands, by area',
  rulesHTML: `
    &middot; Name the world's 15 largest islands — any order<br>
    &middot; Australia and Antarctica don't count — they're continental landmasses<br>
    &middot; Common alternate names are accepted<br>
    &middot; When time expires, the full ranking is revealed with each island's continent and area
  `
});

const stateMapQuiz = new StateMapQuiz({ id:'statemap', states:STATES.map(([name])=>name) });
const canadaMapQuiz = new StateMapQuiz({
  id:'canadamap',
  states:CANADA_PROVINCES,
  lookup:CANADA_PROVINCE_LOOKUP,
  cfg:{ noun:'province or territory', nounPlural:'provinces and territories', regionLabel:'Canada', allLabel:'All 13 provinces & territories', viewBox:'0 0 975 610' },
  loader: async () => {
    const geo = await d3.json('https://cdn.jsdelivr.net/gh/codeforgermany/click_that_hood@main/public/data/canada.geojson');
    const fix = {'Yukon Territory':'Yukon'};
    const features = geo.features.map(f => ({ ...f, properties:{ name: fix[f.properties.name] || f.properties.name } }));
    const projection = d3.geoConicConformal().parallels([49,77]).rotate([96,0]).center([0,63])
      .fitExtent([[10,10],[965,600]], { type:'FeatureCollection', features });
    return { features, path: d3.geoPath(projection) };
  }
});
const findStateQuiz = new FindStateQuiz({ id:'findstate', states:STATES.map(([name])=>name) });
const findStateHardQuiz = new FindStateQuiz({ id:'findstate-hard', states:STATES.map(([name])=>name), hardMode:true });

// Find the Canadian City — target:true cities are quizzed; target:false are red-herring dots.
const CANADA_CITY_DOTS = [
  { name:'Vancouver',   lon:-123.1207, lat:49.2827, target:true },
  { name:'Edmonton',    lon:-113.4938, lat:53.5461, target:true },
  { name:'Calgary',     lon:-114.0719, lat:51.0447, target:true },
  { name:'Winnipeg',    lon: -97.1384, lat:49.8951, target:true },
  { name:'Ottawa',      lon: -75.6972, lat:45.4215, target:true },
  { name:'Toronto',     lon: -79.3832, lat:43.6532, target:true },
  { name:'Hamilton',    lon: -79.8711, lat:43.2557, target:true },
  { name:'Montreal',    lon: -73.5673, lat:45.5017, target:true },
  { name:'Quebec City', lon: -71.2080, lat:46.8139, target:true },
  { name:'Halifax',     lon: -63.5752, lat:44.6488, target:true },
  { name:'Victoria',     lon:-123.3656, lat:48.4284, target:true },
  { name:'Kelowna',      lon:-119.4960, lat:49.8880, target:true },
  { name:'Saskatoon',    lon:-106.6702, lat:52.1332, target:true },
  { name:'Thunder Bay',  lon: -89.2477, lat:48.3809, target:true },
  { name:'Sudbury',      lon: -80.9930, lat:46.4917, target:true },
  { name:'London',       lon: -81.2453, lat:42.9849, target:true },
  { name:'Kingston',     lon: -76.4860, lat:44.2312, target:true },
  { name:'Fredericton',  lon: -66.6431, lat:45.9636, target:true },
  { name:'Charlottetown',lon: -63.1311, lat:46.2382, target:true },
  { name:'Regina',       lon:-104.6189, lat:50.4452, target:true },
];
const findCityQuiz = new FindCityQuiz({ id:'findcity', cities:CANADA_CITY_DOTS });

const waterfallMapQuiz = new FindWaterfallQuiz({ id:'waterfallmap', waterfalls:FAMOUS_WATERFALLS });

// World-atlas names differ from ours for some countries. Anything still
// unmatched is drawn but never quizzed.
const WORLD_MAP_NAME_FIXES = {
  'United States of America':'United States', 'Bosnia and Herz.':'Bosnia and Herzegovina',
  'Central African Rep.':'Central African Republic', 'Dem. Rep. Congo':'Congo, Democratic Republic of the',
  'Congo':'Congo, Republic of the', 'Dominican Rep.':'Dominican Republic', 'Eq. Guinea':'Equatorial Guinea',
  'Czechia':'Czech Republic', 'Macedonia':'North Macedonia', 'eSwatini':'Eswatini', 'Solomon Is.':'Solomon Islands',
  'S. Sudan':'South Sudan'
};
const worldMapQuiz = new StateMapQuiz({
  id:'worldmap',
  states:COUNTRIES,
  lookup:COUNTRY_LOOKUP,
  sampleSize:20,
  cfg:{
    noun:'country', nounPlural:'countries', regionLabel:'the world', allLabel:'The 20 countries in this round',
    viewBox:'0 0 975 520', ringSmall:12,
    sampleNote:'20 randomly chosen countries appear one at a time'
  },
  loader: async () => {
    const world = await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
    const features = topojson.feature(world, world.objects.countries).features
      .filter(f => f.properties.name !== 'Antarctica' && f.properties.name !== 'Fr. S. Antarctic Lands')
      .map(f => {
        const raw = f.properties.name;
        const canonical = WORLD_MAP_NAME_FIXES[raw] || COUNTRY_LOOKUP[normalize(raw)] || raw;
        return { ...f, properties:{ name: canonical } };
      });
    const projection = d3.geoNaturalEarth1()
      .fitExtent([[5,5],[970,515]], { type:'FeatureCollection', features });
    return { features, path: d3.geoPath(projection) };
  }
});

// Somaliland and Northern Cyprus count as Somalia / Cyprus. Tuvalu has no shape
// in the atlas, so it gets a dot.
const FIND_COUNTRY_NAME_FIXES = {
  ...WORLD_MAP_NAME_FIXES,
  'Marshall Is.':'Marshall Islands', 'St. Vin. and Gren.':'Saint Vincent and the Grenadines',
  'Antigua and Barb.':'Antigua and Barbuda', 'Somaliland':'Somalia', 'N. Cyprus':'Cyprus'
};
const findCountryQuiz = new FindCountryQuiz({
  id:'findcountry',
  countries:COUNTRIES,
  lookup:COUNTRY_LOOKUP,
  nameFixes:FIND_COUNTRY_NAME_FIXES,
  points:{ 'Tuvalu':[179.19,-8.52] }
});

const worldOutlineQuiz = new CountryOutlineQuiz({
  id:'worldoutline',
  states:COUNTRIES,
  lookup:COUNTRY_LOOKUP,
  nameFixes:FIND_COUNTRY_NAME_FIXES,
  sampleSize:20,
  cfg:{
    noun:'country', nounPlural:'countries', regionLabel:'the world', allLabel:'The 20 countries in this round',
    viewBox:'0 0 400 400',
    sampleNote:'20 randomly chosen countries appear one at a time',
    highlightNote:'Only the country&rsquo;s outline is shown, enlarged to fill the frame — name it',
    questionLabel:'which country has this outline?',
    ariaLabel:'Outline of a single country, scaled to fill the frame'
  }
});

/* ============================================================
  SPORTS
============================================================ */
const NBA_TEAM_LOOKUP = {};
NBA_TEAMS.forEach(name => { NBA_TEAM_LOOKUP[normalize(name)] = name; });
Object.keys(NBA_TEAM_ALIASES).forEach(k => { NBA_TEAM_LOOKUP[normalize(k)] = NBA_TEAM_ALIASES[k]; });

const NFL_TEAM_LOOKUP = {};
NFL_TEAMS.forEach(name => { NFL_TEAM_LOOKUP[normalize(name)] = name; });
Object.keys(NFL_TEAM_ALIASES).forEach(k => { NFL_TEAM_LOOKUP[normalize(k)] = NFL_TEAM_ALIASES[k]; });

const NHL_TEAM_LOOKUP = {};
NHL_TEAMS.forEach(name => { NHL_TEAM_LOOKUP[normalize(name)] = name; });
Object.keys(NHL_TEAM_ALIASES).forEach(k => { NHL_TEAM_LOOKUP[normalize(k)] = NHL_TEAM_ALIASES[k]; });

const MLB_TEAM_LOOKUP = {};
MLB_TEAMS.forEach(name => { MLB_TEAM_LOOKUP[normalize(name)] = name; });
Object.keys(MLB_TEAM_ALIASES).forEach(k => { MLB_TEAM_LOOKUP[normalize(k)] = MLB_TEAM_ALIASES[k]; });

/* Bonus teams don't count toward the total and only appear if guessed. */
function buildTeamBonus(list){
  const bonusItems = [], bonusLookup = {}, bonusNotes = {};
  list.forEach(t => {
    bonusItems.push(t.name);
    bonusNotes[t.name] = t.note;
    [t.name, ...(t.aliases || [])].forEach(k => { bonusLookup[normalize(k)] = t.name; });
  });
  return { bonusItems, bonusLookup, bonusNotes };
}

const nbaGame = new FreeRecallGame({
  id: 'nba',
  title: 'NBA Teams',
  items: NBA_TEAMS,
  lookup: NBA_TEAM_LOOKUP,
  ...buildTeamBonus(NBA_BONUS_TEAMS),
  duration: 10*60,
  finalTitle: 'Full roll — all 30 NBA teams',
  rulesHTML: `
    &middot; Every NBA team counts once — 30 total<br>
    &middot; Nickname, city + nickname, or a common abbreviation are accepted — city alone doesn't count<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const mlbGame = new FreeRecallGame({
  id: 'mlb',
  title: 'MLB Teams',
  items: MLB_TEAMS,
  lookup: MLB_TEAM_LOOKUP,
  ...buildTeamBonus(MLB_BONUS_TEAMS),
  duration: 10*60,
  finalTitle: 'Full roll — all 30 MLB teams',
  rulesHTML: `
    &middot; Every MLB team counts once — 30 total<br>
    &middot; Nickname, city + nickname, or a common abbreviation are accepted — city alone doesn't count<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const nhlGame = new FreeRecallGame({
  id: 'nhl',
  title: 'NHL Teams',
  items: NHL_TEAMS,
  lookup: NHL_TEAM_LOOKUP,
  ...buildTeamBonus(NHL_BONUS_TEAMS),
  duration: 12*60,
  finalTitle: 'Full roll — all 32 NHL teams',
  rulesHTML: `
    &middot; Every NHL team counts once — 32 total<br>
    &middot; Nickname, city + nickname, or a common abbreviation are accepted — city alone doesn't count<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

const nflGame = new FreeRecallGame({
  id: 'nfl',
  title: 'NFL Teams',
  items: NFL_TEAMS,
  lookup: NFL_TEAM_LOOKUP,
  ...buildTeamBonus(NFL_BONUS_TEAMS),
  duration: 12*60,
  finalTitle: 'Full roll — all 32 NFL teams',
  rulesHTML: `
    &middot; Every NFL team counts once — 32 total<br>
    &middot; Nickname, city + nickname, or a common abbreviation are accepted — city alone doesn't count<br>
    &middot; When time expires, the full roll is revealed with your hits marked
  `
});

// When a new champion is crowned, update the terms, aliases and flags (FIDE
// federation) in sports.json, plus the counts on the index.html card.
const CHESS_CHAMPION_NAMES = [...new Set(CHESS_CHAMPION_TERMS.map(t => t[0]))];
const CHESS_CHAMPION_LOOKUP = {};
CHESS_CHAMPION_NAMES.forEach(name => { CHESS_CHAMPION_LOOKUP[normalize(name)] = [name]; });
Object.keys(CHESS_CHAMPION_ALIASES).forEach(k => { CHESS_CHAMPION_LOOKUP[normalize(k)] = CHESS_CHAMPION_ALIASES[k]; });

const chessChampionsGame = new PresidentsRecallGame({
  id: 'chesschampions',
  title: 'Chess World Champions',
  terms: CHESS_CHAMPION_TERMS,
  flags: CHESS_CHAMPION_FLAGS,
  lookup: CHESS_CHAMPION_LOOKUP,
  duration: 6*60,
  peopleLabel: 'champions',
  termLabel: 'reigns',
  finalTitle: 'Full roster — every World Chess Champion from Steinitz to the present',
  rulesHTML: `
    &middot; Name all ${CHESS_CHAMPION_NAMES.length} World Chess Champions since the title was first awarded in 1886, in any order<br>
    &middot; Some world champions won the title back, so they appear more than once — guess them once to get credit for every reign<br>
    &middot; Follows the traditional lineage of the title (through the 1993&ndash;2006 split)<br>
    &middot; Full name or last name is accepted<br>
    &middot; When time expires, the full roster is revealed in chronological order with years held
  `
});

const chessRecordsQuiz = new MultipleChoiceQuiz({
  id: 'chessrecords',
  pairs: CHESS_RECORDS_QUIZ,
  questionCount: 10,
  optionCount: 4,
  duration: 8*60,
  promptLabel: "chess records — which answer?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions, picked at random from a pool of ${CHESS_RECORDS_QUIZ.length}, on top-level chess records, milestones and famous matches<br>
    &middot; Pick the correct answer from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

// Famous Chess Games #1-4: to add a position, append { name (SAN move), image,
// game, aliases } in sports.json, put the board SVG in images/chess/, and update
// the item count on the index.html card.
const famousChessGamesQuiz = new PromptQuiz({
  id: 'famouschessgames',
  pairs: FAMOUS_CHESS_GAMES.map(g => ({
    prompt: g.image,
    answer: g.name,
    aliases: g.aliases || []
  })),
  duration: 8*60,
  mode: 'image',
  promptLabel: "which move was played?",
  finalRollLabel: `Full roll — all ${FAMOUS_CHESS_GAMES.length} famous positions`,
  rulesHTML: `
    &middot; A board from a famous game appears one at a time in random order — ${FAMOUS_CHESS_GAMES.length} total<br>
    &middot; The caption names the game and which side is to move; type the move that was actually played<br>
    &middot; Use standard algebraic notation (e.g. Nf3, Qxd4, O-O) — check symbols (+, #) and !/? marks are optional<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const famousChessGames2Quiz = new PromptQuiz({
  id: 'famouschessgames2',
  pairs: FAMOUS_CHESS_GAMES_2.map(g => ({
    prompt: g.image,
    answer: g.name,
    aliases: g.aliases || []
  })),
  duration: 8*60,
  mode: 'image',
  promptLabel: "which move was played?",
  finalRollLabel: `Full roll — all ${FAMOUS_CHESS_GAMES_2.length} famous positions`,
  rulesHTML: `
    &middot; A board from a famous game appears one at a time in random order — ${FAMOUS_CHESS_GAMES_2.length} total<br>
    &middot; The caption names the game and which side is to move; type the move that was actually played<br>
    &middot; Use standard algebraic notation (e.g. Nf3, Qxd4, O-O) — check symbols (+, #) and !/? marks are optional<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const famousChessGames3Quiz = new PromptQuiz({
  id: 'famouschessgames3',
  pairs: FAMOUS_CHESS_GAMES_3.map(g => ({
    prompt: g.image,
    answer: g.name,
    aliases: g.aliases || []
  })),
  duration: 8*60,
  mode: 'image',
  promptLabel: "which move was played?",
  finalRollLabel: `Full roll — all ${FAMOUS_CHESS_GAMES_3.length} famous positions`,
  rulesHTML: `
    &middot; A board from a famous game appears one at a time in random order — ${FAMOUS_CHESS_GAMES_3.length} total<br>
    &middot; The caption names the game and which side is to move; type the move that was actually played<br>
    &middot; Use standard algebraic notation (e.g. Nf3, Qxd4, O-O) — check symbols (+, #) and !/? marks are optional<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const famousChessGames4Quiz = new PromptQuiz({
  id: 'famouschessgames4',
  pairs: FAMOUS_CHESS_GAMES_4.map(g => ({
    prompt: g.image,
    answer: g.name,
    aliases: g.aliases || []
  })),
  duration: 8*60,
  mode: 'image',
  promptLabel: "which move was played?",
  finalRollLabel: `Full roll — all ${FAMOUS_CHESS_GAMES_4.length} famous positions`,
  rulesHTML: `
    &middot; A board from a famous game appears one at a time in random order — ${FAMOUS_CHESS_GAMES_4.length} total<br>
    &middot; The caption names the game and which side is to move; type the move that was actually played<br>
    &middot; Use standard algebraic notation (e.g. Nf3, Qxd4, O-O) — check symbols (+, #) and !/? marks are optional<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const big4MapQuiz = new Big4MapQuiz({
  id: 'big4map',
  regions: BIG4_TEAM_REGIONS,
  bonus: BIG4_BONUS_REGIONS,
  notes: BIG4_REGION_NOTES,
  canadaShown: ['British Columbia','Alberta','Saskatchewan','Manitoba','Ontario','Quebec','New Brunswick','Prince Edward Island'],
  rulesHTML: `
    &middot; The map shows the lower 48 US states plus eight southern Canadian provinces<br>
    &middot; Click every state or province where at least one NBA, NFL, MLB or NHL team plays — ${Object.keys(BIG4_TEAM_REGIONS).length} in all<br>
    &middot; A team counts where it plays its home games (the New York Giants and Jets play in New Jersey)<br>
    &middot; Minefield: one wrong click ends the game immediately<br>
    &middot; Zoom with + / − (or pinch/scroll) and drag to pan; no clock, but you can give up to see what you missed
  `
});

const realTeamQuiz = new RealTeamQuiz({
  id: 'realteam',
  duration: 3*60,
  questionsPerLevel: 5,
  maxLevel: 5,
  data: {
    leagues: { NBA: NBA_TEAMS, NFL: NFL_TEAMS, NHL: NHL_TEAMS, MLB: MLB_TEAMS },
    regions: BIG4_TEAM_REGIONS,
    bonus: BIG4_BONUS_REGIONS,
    ...REAL_TEAM_QUIZ
  },
  rulesHTML: `
    &middot; Four team names appear — exactly one is a real NBA, NFL, NHL or MLB team, and the other three are fakes<br>
    &middot; Click the real one (or press 1&ndash;4) — the real teams are drawn at random from all ${NBA_TEAMS.length + NFL_TEAMS.length + NHL_TEAMS.length + MLB_TEAMS.length} of them<br>
    &middot; The fakes get harder every few questions: early ones are obvious, later ones are built from real cities and nicknames<br>
    &middot; Minefield: one wrong pick ends the quiz immediately<br>
    &middot; Otherwise the quiz ends when the clock runs out — answer as many as you can
  `
});

/* ============================================================
  STATE SHOWCASE / PROVINCE SHOWCASE
============================================================ */
// To add a state quiz: add its questions to us-state-showcase.json, list the
// constant in the QUIZ_DATA destructuring above, and add an entry here.
const STATE_SHOWCASE_QUIZZES = [
  { id: 'alaska',     state: 'Alaska',     subtitle: 'Frontier Facts',      questions: ALASKA_TRIVIA },
  { id: 'arizona',    state: 'Arizona',    subtitle: 'Desert Discoveries',      questions: ARIZONA_TRIVIA },
  { id: 'california', state: 'California', subtitle: 'Golden Genius',      questions: CALIFORNIA_TRIVIA },
  { id: 'connecticut', state: 'Connecticut', subtitle: 'Nutmeg Knowledge',  questions: CONNECTICUT_TRIVIA },
  { id: 'delaware',  state: 'Delaware',  subtitle: 'First State Facts',    questions: DELAWARE_TRIVIA },
  { id: 'maine',     state: 'Maine',     subtitle: 'Pine Puzzler',         questions: MAINE_TRIVIA },
  { id: 'maryland',  state: 'Maryland',  subtitle: 'Miscellanea',   questions: MARYLAND_TRIVIA },
  { id: 'minnesota', state: 'Minnesota', subtitle: 'Northstar Knowhow',    questions: MINNESOTA_TRIVIA },
  { id: 'newyork',   state: 'New York',  subtitle: 'Empire Smart',         questions: NEW_YORK_TRIVIA },
];

const stateShowcaseQuizInstances = initStateShowcase(STATE_SHOWCASE_QUIZZES);

// To add a province/territory quiz: add its questions to
// canada-province-showcase.json, list the constant above, and add an entry here.
const CANADA_SHOWCASE_QUIZZES = [
  { id: 'alberta',      state: 'Alberta',       subtitle: 'Wild Rose Wisdom',          questions: ALBERTA_TRIVIA },
  { id: 'newbrunswick', state: 'New Brunswick', subtitle: 'Fundy Facts',               questions: NEW_BRUNSWICK_TRIVIA },
  { id: 'ontario',      state: 'Ontario',       subtitle: 'Trillium Trivia',           questions: ONTARIO_TRIVIA },
  { id: 'quebec',       state: 'Quebec',        subtitle: 'Je Me Souviens',            questions: QUEBEC_TRIVIA },
  { id: 'yukon',        state: 'Yukon',         subtitle: 'North of 60',               questions: YUKON_TRIVIA },
];

const canadaShowcaseQuizInstances = initCanadaShowcase(CANADA_SHOWCASE_QUIZZES);

/* ============================================================
  HISTORY
============================================================ */
const presidentsGame = new PresidentsRecallGame({
  id: 'presidents',
  title: 'US Presidents',
  terms: PRESIDENTS_TERMS,
  lookup: PRESIDENT_LOOKUP,
  duration: 10*60,
  finalTitle: 'Full roster — all 47 terms, chronological from Washington',
  rulesHTML: `
    &middot; 45 presidents across 47 terms — Some presidents served two non-consecutive terms and appear twice<br>
    &middot; Full name, last name, or common abbreviations are all accepted<br>
    &middot; A shared last name gives you credit for all presidents with that last name<br>
    &middot; When time expires, the full roster is revealed in chronological order with years served
  `
});

const pmsGame = new PresidentsRecallGame({
  id: 'pms',
  title: 'Canadian Prime Ministers',
  terms: PM_TERMS,
  lookup: PM_LOOKUP,
  duration: 6*60,
  peopleLabel: 'prime ministers',
  finalTitle: 'Full roster — all 29 terms, chronological from Macdonald',
  rulesHTML: `
    &middot; 24 prime ministers across 29 terms — several served multiple non-consecutive terms and appear more than once<br>
    &middot; Full name, last name, or common short forms are accepted<br>
    &middot; There is one last name shared between two PMs. Guessing it will give you credit for both<br>
    &middot; When time expires, the full roster is revealed in chronological order with years served
  `
});

const monarchsGame = new PresidentsRecallGame({
  id: 'monarchs',
  title: 'English & British Monarchs',
  terms: ENGLISH_MONARCH_TERMS,
  lookup: ENGLISH_MONARCH_LOOKUP,
  duration: 6*60,
  peopleLabel: 'monarchs',
  finalTitle: 'Full roster — English & British monarchs from 1066 to present',
  rulesHTML: `
    &middot; Name the English monarchs from 1066-1707, then the monarchs of Great Britain from 1707-present<br>
    &middot; Some monarchs appear twice because of their separate reigns<br>
    &middot; Full names, regnal numbers, and common historical nicknames are accepted<br>
    &middot; When time expires, the full roster is revealed in chronological order with years served
  `
});

const chineseDynastiesGame = new PresidentsRecallGame({
  id: 'chinesedynasties',
  title: 'Chinese Dynasties',
  terms: CHINESE_DYNASTY_TERMS,
  lookup: CHINESE_DYNASTY_LOOKUP,
  duration: 5*60,
  peopleLabel: 'dynasties',
  termLabel: 'entries',
  finalTitle: 'Full roster — Chinese dynasties from the Xia to the Qing',
  rulesHTML: `
    &middot; Name the 15 major dynasties and periods of imperial China in any order<br>
    &middot; Divided eras count as one entry<br>
    &middot; Three entries are periods rather than single dynasties<br>
    &middot; When time expires, the full roster is revealed in chronological order with approximate dates
  `
});

const romanEmperorsGame = new MultipleChoiceQuiz({
  id: 'romanemperors',
  pairs: Object.entries(ROMAN_EMPEROR_CLUES).map(([name, clue]) => ({ prompt: clue, answer: name })),
  questionCount: 10,
  distractorPool: ROMAN_EMPEROR_NAMES,
  optionCount: 4,
  duration: 5*60,
  promptLabel: "which Roman emperor does this clue describe?",
  finalRollLabel: 'Full roll — the 10 emperors in this round',
  rulesHTML: `
    &middot; A clue about one Roman emperor appears — 10 questions per round, drawn from the most famous emperors<br>
    &middot; Pick the matching emperor from 4 options — all four are real emperors between Augustus and Constantine<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

const ancientEgyptQuiz = new MultipleChoiceQuiz({
  id: 'ancientegypt',
  pairs: ANCIENT_EGYPT_QUIZ,   // [{ label, prompt, answer, distractors: [3] }, ...]
  questionCount: 10,
  optionCount: 4,
  duration: 10*60,
  promptLabel: "ancient egypt — what's the answer?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions per round, drawn from a larger pool<br>
    &middot; Questions cover a variety of subjects and themes related to Ancient Egypt<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

const ancientWondersQuiz = new PromptQuiz({
  id: 'ancientwonders',
  pairs: ANCIENT_WONDERS.map(w => ({
    prompt: w.image,
    answer: w.name,
    aliases: w.aliases || []
  })),
  duration: 3*60,
  mode: 'image',
  promptLabel: "name this wonder",
  finalRollLabel: `Full roll — all ${ANCIENT_WONDERS.length} wonders`,
  rulesHTML: `
    &middot; A picture of an ancient wonder appears one at a time in random order — ${ANCIENT_WONDERS.length} total<br>
    &middot; Type the wonder's name — common alternate names are accepted<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const ancientGreeceMapQuiz = new FindEventQuiz({ id:'ancientgreecemap', places:ANCIENT_GREECE_MAP, rounds:15 });

/* ============================================================
  SCIENCE + NATURE
============================================================ */
const periodicTableQuiz = new PromptQuiz({
  id: 'periodic',
  pairs: ELEMENTS.map(symbol => ({
    prompt: symbol,
    answer: ELEMENT_NAMES[symbol].answer,
    aliases: ELEMENT_NAMES[symbol].aliases || []
  })),
  duration: 20*60,
  mode: 'text',
  promptLabel: "what element has the symbol",
  finalRollLabel: 'Full roll — all 118 elements',
  rulesHTML: `
    &middot; Every element's atomic symbol appears once, in random order — 118 total<br>
    &middot; Type the full element name for each<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const ELEMENT_FULL_NAMES = ELEMENTS.map(symbol => ELEMENT_NAMES[symbol].answer);
const ELEMENT_LOOKUP = {};
// Deliberately built from full names + aliases only — atomic symbols
// (e.g. "Na", "Fe") are never added as keys, so abbreviations aren't accepted.
ELEMENTS.forEach(symbol => {
  const entry = ELEMENT_NAMES[symbol];
  ELEMENT_LOOKUP[normalize(entry.answer)] = entry.answer;
  (entry.aliases || []).forEach(alias => {
    ELEMENT_LOOKUP[normalize(alias)] = entry.answer;
  });
});

const elementsGame = new FreeRecallGame({
  id: 'elements',
  title: 'Periodic Table',
  items: ELEMENT_FULL_NAMES,
  lookup: ELEMENT_LOOKUP,
  duration: 20*60,
  preserveOrder: true,
  finalTitle: 'Full roll — all 118 elements, by atomic number',
  rulesHTML: `
    &middot; Every element counts once — 118 total<br>
    &middot; Type the full element name — atomic symbols like "Na" or "Fe" don't count here<br>
    &middot; Some common alternate spellings are accepted<br>
    &middot; When time expires, the full roll is revealed in atomic-number order with your hits marked
  `
});

// Skip clues that spell out their own answer.
const ELEMENT_GUESS_PAIRS = Object.keys(ELEMENT_HINTS)
  .filter(symbol => ELEMENT_NAMES[symbol] &&
    !ELEMENT_HINTS[symbol].toLowerCase().includes(ELEMENT_NAMES[symbol].answer.toLowerCase()))
  .map(symbol => ({ prompt: ELEMENT_HINTS[symbol], answer: ELEMENT_NAMES[symbol].answer }));

const elementGuessQuiz = new MultipleChoiceQuiz({
  id: 'elementguess',
  pairs: ELEMENT_GUESS_PAIRS,
  questionCount: 10,
  distractorPool: ELEMENT_FULL_NAMES,
  optionCount: 4,
  duration: 5*60,
  promptLabel: "which element does this clue describe?",
  finalRollLabel: 'Full roll — the 10 elements in this round',
  rulesHTML: `
    &middot; A clue about one element appears — 10 questions per round<br>
    &middot; Pick the matching element from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

// Keep the element's own name out of its clue.
const ELEMOJI_PER_ROUND = 15;
const elemojiQuiz = new PromptQuiz({
  id: 'elemoji',
  pairs: ELEMOJI_PUZZLES.map(({ symbol, emoji, clue }) => {
    const { answer } = ELEMENT_NAMES[symbol];
    return {
      prompt: emoji,
      sub: clue,
      answer,
      aliases: ELEMENT_NAMES[symbol].aliases || [],
      hint: `Starts with \u201C${answer[0]}\u201D \u00B7 ${answer.length} letters \u00B7 symbol ${symbol}`
    };
  }),
  sampleSize: ELEMOJI_PER_ROUND,
  duration: 6*60,
  mode: 'text',
  fuzzy: true,
  promptLabel: "which element hides in this puzzle?",
  finalRollLabel: `Full roll \u2014 the ${ELEMOJI_PER_ROUND} puzzles in this round`,
  rulesHTML: `
    &middot; An emoji puzzle appears with a clue \u2014 wordplay, science, geography, history or pop culture \u2014 ${ELEMOJI_PER_ROUND} puzzles per round, drawn from a pool of ${ELEMOJI_PUZZLES.length}<br>
    &middot; Type the name of the element it points to (a single typo is forgiven on long names)<br>
    &middot; Stuck? Hint reveals the first letter, the length and the element's symbol (no penalty), or Skip and it comes back around later<br>
    &middot; The round ends when you've solved them all or time runs out
  `
});

// Reuses StateMapQuiz, drawing each element as a rectangular map "feature".
function buildTableCells(){
  const out = [];
  const add = (z, row, col) => out.push({ z, row, col });
  const fill = (z0, z1, row, col0) => { for (let z = z0; z <= z1; z++) add(z, row, col0 + (z - z0)); };
  add(1,1,1); add(2,1,18);
  fill(3,4,2,1);   fill(5,10,2,13);
  fill(11,12,3,1); fill(13,18,3,13);
  fill(19,36,4,1);
  fill(37,54,5,1);
  fill(55,56,6,1); fill(72,86,6,4);
  fill(87,88,7,1); fill(104,118,7,4);
  fill(57,71,9,3);
  fill(89,103,10,3);
  return out;
}
function makeTableLoader(mapId){
  return async () => {
    const S = 54, X0 = 26, Y0 = 26, GAP = 0.5;
    const yOf = row => Y0 + (row - 1 + (row >= 9 ? GAP : 0)) * S;
    const xOf = col => X0 + (col - 1) * S;
    const features = buildTableCells().map(({ z, row, col }) => ({
      type:'Feature', properties:{ name:ELEMENT_FULL_NAMES[z - 1] }, cell:{ x:xOf(col), y:yOf(row) }
    }));
    const path = f => { const { x, y } = f.cell; return `M${x},${y}h${S}v${S}h${-S}z`; };
    path.bounds = f => [[f.cell.x, f.cell.y], [f.cell.x + S, f.cell.y + S]];
    const svg = d3.select(document.getElementById(mapId + '-map'));
    svg.selectAll('.axis-label').remove();
    const lab = (txt, x, y) => svg.append('text').attr('class','axis-label').attr('x',x).attr('y',y)
      .attr('text-anchor','middle').attr('dominant-baseline','middle').text(txt);
    for (let g = 1; g <= 18; g++) lab(g, xOf(g) + S / 2, Y0 - 12);
    for (let p = 1; p <= 7; p++) lab(p, X0 - 13, yOf(p) + S / 2);
    lab('La–Lu', xOf(3) - 6, yOf(9) + S / 2).attr('text-anchor','end');
    lab('Ac–Lr', xOf(3) - 6, yOf(10) + S / 2).attr('text-anchor','end');
    return { features, path };
  };
}
const tableMapQuiz = new StateMapQuiz({
  id:'tablemap',
  states:ELEMENT_FULL_NAMES,
  lookup:ELEMENT_LOOKUP,
  cfg:{
    noun:'element', nounPlural:'elements', regionLabel:'the periodic table', allLabel:'All 118 elements',
    viewBox:'0 0 1010 590',
    highlightNote:'A single element is highlighted on the periodic table — name it',
    questionLabel:'which element is highlighted?',
    ariaLabel:'Periodic table with one highlighted element'
  },
  loader: makeTableLoader('tablemap')
});

const findElementQuiz = new FindStateQuiz({
  id:'findelement',
  states:ELEMENT_FULL_NAMES,
  loader: makeTableLoader('findelement'),
  cfg:{
    noun:'element', nounPlural:'elements', regionNoun:'periodic table',
    viewBox:'0 0 1010 590',
    ariaLabel:'Periodic table — click the cell for the named element',
    revealNote:'on the table',
    rulesHTML:`
      &middot; ${ELEMENT_FULL_NAMES.length} elements appear one at a time in random order<br>
      &middot; You're given an element's name — click its cell on the periodic table<br>
      &middot; Group (1–18) and period (1–7) numbers are shown around the edge to help you navigate<br>
      &middot; One click per element; the correct cell is revealed either way<br>
      &middot; No clock — take your time and see how many you can get
    `
  }
});

const PLANET_LOOKUP = {};
PLANETS.forEach(name => { PLANET_LOOKUP[normalize(name)] = name; });
const PLANET_BONUS_LOOKUP = {};
PLANET_BONUS_LOOKUP[normalize(PLANET_BONUS.name)] = PLANET_BONUS.name;

const planetsGame = new FreeRecallGame({
  id: 'planets',
  title: 'Name the Planets',
  items: PLANETS,
  lookup: PLANET_LOOKUP,
  duration: 3*60,
  preserveOrder: true,
  bonusItems: [PLANET_BONUS.name],
  bonusLookup: PLANET_BONUS_LOOKUP,
  bonusNote: PLANET_BONUS.note,
  finalTitle: 'Full roll — all 8 planets, by distance from the Sun',
  rulesHTML: `
    &middot; Name all 8 planets in our solar system — order doesn't matter<br>
    &middot; When time expires, the full roll is revealed in order from the Sun with your hits marked
  `
});

// Limited to moons with well-known facts, to avoid obscure clues.
const MOON_QUIZ_NAMES = [
  'Io', 'Europa', 'Ganymede', 'Callisto',
  'Metis', 'Amalthea',
  'Himalia', 'Valetudo', 'Pasiphae', 'Sinope'
];

const moonsQuiz = new MultipleChoiceQuiz({
  id: 'moons',
  pairs: MOON_QUIZ_NAMES.map(name => ({ prompt: JUPITER_MOON_HINTS[name], answer: name })),
  distractorPool: JUPITER_MOONS,
  optionCount: 4,
  duration: 5*60,
  promptLabel: "which moon of Jupiter does this clue describe?",
  finalRollLabel: 'Full roll — 10 featured moons of Jupiter',
  rulesHTML: `
    &middot; A clue about one of Jupiter's moons appears — 10 total<br>
    &middot; Pick the matching moon from 4 options — all four are real moons of Jupiter<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

const spaceFactsQuiz = new MultipleChoiceQuiz({
  id: 'spacefacts',
  pairs: SPACE_FACTS_QUIZ,
  questionCount: 10,
  optionCount: 4,
  duration: 8*60,
  promptLabel: "cosmic curveballs — which answer?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions, picked at random from a pool of ${SPACE_FACTS_QUIZ.length}, on surprising facts about outer space<br>
    &middot; Pick the correct answer from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

// Diameter and planet are baked into each display string, so FreeRecallGame
// needs no changes to show them.
const LARGEST_MOONS_DISPLAY = LARGEST_MOONS.map(m => `${m.name} — ${m.diameterKm.toLocaleString()} km — orbits ${m.planet}`);
const LARGEST_MOONS_LOOKUP = {};
LARGEST_MOONS.forEach((m, i) => { LARGEST_MOONS_LOOKUP[normalize(m.name)] = LARGEST_MOONS_DISPLAY[i]; });

const largestMoonsGame = new FreeRecallGame({
  id: 'largestmoons',
  title: 'Largest Moons in the Solar System',
  items: LARGEST_MOONS_DISPLAY,
  lookup: LARGEST_MOONS_LOOKUP,
  duration: 10*60,
  preserveOrder: true,
  finalTitle: 'Full roll — the 25 largest moons, largest to smallest',
  rulesHTML: `
    &middot; Name the 25 largest moons in the solar system — order doesn't matter<br>
    &middot; When time expires, the full roll is revealed largest to smallest, with each moon's diameter and the planet it orbits
  `
});

const cactiQuiz = new PromptQuiz({
  id: 'cacti',
  pairs: CACTI.map(c => ({
    prompt: c.image,
    answer: c.name,
    aliases: c.aliases || []
  })),
  duration: 5*60,
  mode: 'image',
  promptLabel: "name this cactus",
  finalRollLabel: `Full roll — all ${CACTI.length} cacti`,
  rulesHTML: `
    &middot; A picture of a cactus appears one at a time in random order — ${CACTI.length} total<br>
    &middot; Type the cactus's name — common alternate names are accepted<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

const largestAnimalsQuiz = new TriviaQuiz({
  id: 'largestanimals',
  questions: LARGEST_ANIMALS_TRIVIA,
  rulesHTML: `
    &middot; ${LARGEST_ANIMALS_TRIVIA.length} questions, each a clue about one of the world's record-breaking animals<br>
    &middot; One question at a time — no clock, just recall<br>
    &middot; Type the animal's name and hit enter or submit — common alternate names are accepted<br>
    &middot; You'll see the correct answer immediately after each question<br>
    &middot; At the end, review your full scorecard
  `
});

const recordPlantsQuiz = new TriviaQuiz({
  id: 'recordplants',
  questions: RECORD_PLANTS_TRIVIA,
  rulesHTML: `
    &middot; ${RECORD_PLANTS_TRIVIA.length} questions, each a clue about a record-breaking plant<br>
    &middot; One question at a time — no clock, just recall<br>
    &middot; Type the plant's name and hit enter or submit — common alternate names are accepted<br>
    &middot; You'll see the correct answer immediately after each question<br>
    &middot; At the end, review your full scorecard
  `
});

const fastestAnimalsQuiz = new MultipleChoiceQuiz({
  id: 'fastestanimals',
  pairs: FASTEST_ANIMALS_QUIZ,
  questionCount: 10,
  optionCount: 4,
  duration: 10*60,
  promptLabel: "fastest animals — which animal?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions, each a clue about one of the fastest animals on land, in the air or in the water<br>
    &middot; Pick the matching animal from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

// Keep each animal's name (and aliases) out of its clue, and keep every emoji
// line unique (results are keyed by it).
const ANIMAL_PUZZLES_PER_ROUND = 15;
const punSafariQuiz = new PromptQuiz({
  id: 'punsafari',
  pairs: ANIMAL_PUZZLES.map(({ answer, aliases, kind, emoji, clue }) => {
    const lens = answer.split(' ').map(w => w.length);
    const letters = lens.length > 1 ? `${lens.join(' + ')} letters` : `${lens[0]} letters`;
    const article = /^[aeiou]/i.test(kind) ? 'An' : 'A';
    return {
      prompt: emoji,
      sub: clue,
      answer,
      aliases: aliases || [],
      hint: `${article} ${kind} \u00B7 starts with \u201C${answer[0]}\u201D \u00B7 ${letters}`
    };
  }),
  sampleSize: ANIMAL_PUZZLES_PER_ROUND,
  duration: 6*60,
  mode: 'text',
  fuzzy: true,
  promptLabel: "which animal hides in this puzzle?",
  finalRollLabel: `Full roll \u2014 the ${ANIMAL_PUZZLES_PER_ROUND} puzzles in this round`,
  rulesHTML: `
    &middot; An emoji puzzle appears with a clue \u2014 rebuses, puns, pop culture, geography or history \u2014 ${ANIMAL_PUZZLES_PER_ROUND} puzzles per round, drawn from a pool of ${ANIMAL_PUZZLES.length}<br>
    &middot; Type the name of the animal it points to (a single typo is forgiven on long names)<br>
    &middot; Stuck? Hint reveals the kind of animal, its first letter and its length (no penalty), or Skip and it comes back around later<br>
    &middot; The round ends when you've solved them all or time runs out
  `
});

const animalHabitatQuiz = new AnimalHabitatQuiz({ id:'animalhabitats', ...ANIMAL_HABITATS });

/* ============================================================
  GENERAL KNOWLEDGE
============================================================ */
// To add a Category Connectors quiz, add one entry to connectors.json; the rest
// is generated by initConnectorsShowcase() in index.html.
const connectorsQuizInstances = initConnectorsShowcase(CONNECTORS_QUIZZES);

const usNationalParks = QUIZ_DATA.US_NATIONAL_PARKS_QUIZ;

new MultipleChoiceQuiz({
  id: 'usnationalparks',
  pairs: usNationalParks.map(q => ({
    prompt: q.prompt,
    answer: q.answer
  })),
  distractorPool: usNationalParks.map(q => q.answer),
  optionCount: 4,
  questionCount: 12,
  duration: 8 * 60,
  promptLabel: 'which national park is described?',
  finalRollLabel: `Full roll — all ${usNationalParks.length} national parks`,
  rulesHTML: `
    &middot; A clue about a US national park appears — 12 questions per round, drawn from a larger pool<br>
    &middot; Pick the matching national park from 4 options — all four are real national parks<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 12 or time runs out
  `
});

const canadianNationalParks = QUIZ_DATA.CANADIAN_NATIONAL_PARKS_QUIZ;

new MultipleChoiceQuiz({
  id: 'canadiannationalparks',
  pairs: canadianNationalParks.map(q => ({
    prompt: q.prompt,
    answer: q.answer
  })),
  distractorPool: canadianNationalParks.map(q => q.answer),
  optionCount: 4,
  questionCount: 12,
  duration: 8 * 60,
  promptLabel: 'which national park is described?',
  finalRollLabel: `Full roll — all ${canadianNationalParks.length} national parks`,
  rulesHTML: `
    &middot; A clue about a Canadian national park appears — 12 questions per round, drawn from a larger pool<br>
    &middot; Pick the matching park from 4 options — all four are real national parks or national park reserves<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 12 or time runs out
  `
});

const kenyanNationalParks = QUIZ_DATA.KENYAN_NATIONAL_PARKS_QUIZ;

new MultipleChoiceQuiz({
  id: 'kenyannationalparks',
  pairs: kenyanNationalParks.map(q => ({
    prompt: q.prompt,
    answer: q.answer
  })),
  distractorPool: kenyanNationalParks.map(q => q.answer),
  optionCount: 4,
  questionCount: 12,
  duration: 8 * 60,
  promptLabel: 'which national park is described?',
  finalRollLabel: `Full roll — all ${kenyanNationalParks.length} national parks and reserves`,
  rulesHTML: `
    &middot; A clue about a Kenyan national park appears — 12 questions per round, drawn from a larger pool<br>
    &middot; Pick the matching park from 4 options — all four are real national parks, marine parks, or national reserves<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 12 or time runs out
  `
});

const flightTimeQuiz = new MultipleChoiceQuiz({
  id: 'airtravel',
  pairs: AIR_TRAVEL_QUIZ,
  questionCount: 7,
  optionCount: 4,
  duration: 5*60,
  promptLabel: "How long would it take to fly between these two cities?",
  finalRollLabel: 'Full roll — the 7 city pairs in this round',
  rulesHTML: `
    &middot; Two cities are shown, you must determine the flight time between them<br>
    &middot; Pick the closest flight time from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 7 or time runs out
  `
});

const airportCodesQuiz = new PromptQuiz({
  id: 'airportcodes',
  pairs: AIRPORT_CODES_QUIZ,
  sampleSize: 7,
  duration: 3*60,
  mode: 'short',
  maxLength: 3,
  promptLabel: "what's the 3-letter code for",
  finalRollLabel: 'Full roll — the 7 airports in this round',
  rulesHTML: `
    &middot; 7 airports, picked at random from a pool of ${AIRPORT_CODES_QUIZ.length}, appear one at a time<br>
    &middot; Type the 3-letter IATA airport code for each (the code on a luggage tag)<br>
    &middot; Use Skip if you're stuck; the round ends when you finish all 7 or time runs out
  `
});

const famousAirportsQuiz = new MultipleChoiceQuiz({
  id: 'famousairports',
  pairs: FAMOUS_AIRPORTS_QUIZ,
  questionCount: 10,
  optionCount: 4,
  duration: 8*60,
  promptLabel: "famous airports — which airport?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions, picked at random from a pool of ${FAMOUS_AIRPORTS_QUIZ.length}, on airport records, quirks and historic events<br>
    &middot; Pick the matching airport from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

const extremeRegionsQuiz = new TriviaQuiz({
  id: 'extremeregions',
  questions: EXTREME_REGIONS,
  rulesHTML: `
    &middot; ${EXTREME_REGIONS.length} questions, one at a time — no clock, just recall<br>
    &middot; Type your answer and hit enter or submit<br>
    &middot; You'll see the correct answer immediately after each question<br>
    &middot; At the end, review your full scorecard
  `
});

const ancientAmericasQuiz = new TriviaQuiz({
  id: 'ancientamericas',
  questions: ANCIENT_AMERICAS_TRIVIA,
  rulesHTML: `
    &middot; ${ANCIENT_AMERICAS_TRIVIA.length} questions on the Maya, Aztec, Inca and other ancient peoples of the Americas<br>
    &middot; One question at a time — no clock, just recall<br>
    &middot; Type your answer and hit enter or submit<br>
    &middot; You'll see the correct answer immediately after each question<br>
    &middot; At the end, review your full scorecard
  `
});

// The per-question distractors in 20th-century-events.json are unused:
// fixedOptions offers all ten decades instead.
const guessDecadeQuiz = new MultipleChoiceQuiz({
  id: 'guessdecade',
  pairs: GUESS_THE_DECADE_QUIZ,
  questionCount: 10,
  // Every question offers all ten decades, in chronological order (see .mc-grid in index.html).
  fixedOptions: Array.from({ length: 10 }, (_, i) => `${1900 + i * 10}s`),
  duration: 8*60,
  promptLabel: "which decade did this happen in?",
  finalRollLabel: 'Full roll — the 10 events in this round',
  rulesHTML: `
    &middot; 10 historic events, picked at random from a pool of ${GUESS_THE_DECADE_QUIZ.length}, each one from the 20th century (1900&ndash;1999)<br>
    &middot; Pick the decade that the event happened in<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

const ww2BattlesQuiz = new MultipleChoiceQuiz({
  id: 'ww2battles',
  pairs: WW2_BATTLES_QUIZ,
  questionCount: 10,
  optionCount: 4,
  duration: 10*60,
  promptLabel: "world war ii — what's the answer?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions per round, drawn from a pool of ${WW2_BATTLES_QUIZ.length}<br>
    &middot; Questions cover important battles, turning points and lesser-known stories of World War II<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

// In the JSON, `accepted` holds lowercase alternate names.
const modernInventionsQuiz = new TriviaQuiz({
  id: 'moderninventions',
  questions: MODERN_INVENTIONS_TRIVIA,
  rulesHTML: `
    &middot; ${MODERN_INVENTIONS_TRIVIA.length} questions on important inventions of the 20th century<br>
    &middot; Each clue gives the inventor (where there is one), the year and a lesser-known fact<br>
    &middot; One question at a time — no clock, just recall<br>
    &middot; Type the invention and hit enter or submit — common alternate names are accepted<br>
    &middot; You'll see the correct answer immediately after each question<br>
    &middot; At the end, review your full scorecard
  `
});

// Ranked by architectural height (spires count, antennas don't), completed
// buildings only. When updating, also change the item count on the home-page card.
const NYC_TALLEST_NAMES = NYC_TALLEST_BUILDINGS.map(b => b.name);
const NYC_TALLEST_INFO = Object.fromEntries(NYC_TALLEST_BUILDINGS.map(b => [b.name, b]));
const NYC_TALLEST_LOOKUP = {};
NYC_TALLEST_BUILDINGS.forEach(b => {
  NYC_TALLEST_LOOKUP[normalize(b.name)] = b.name;
  (b.aliases || []).forEach(al => { NYC_TALLEST_LOOKUP[normalize(al)] = b.name; });
});

const nycTallestGame = new FreeRecallGame({
  id: 'nyctallest',
  title: 'Tallest Buildings in NYC',
  items: NYC_TALLEST_NAMES,
  lookup: NYC_TALLEST_LOOKUP,
  duration: 5*60,
  preserveOrder: true,
  itemDetail: name => `${NYC_TALLEST_INFO[name].heightFt.toLocaleString('en-US')} ft &middot; ${NYC_TALLEST_INFO[name].year}`,
  finalTitle: `Full ranking — the ${NYC_TALLEST_NAMES.length} tallest buildings in NYC, tallest first`,
  rulesHTML: `
    &middot; Name the ${NYC_TALLEST_NAMES.length} tallest completed buildings in New York City — any order<br>
    &middot; Ranked by architectural height: spires count, antennas don't<br>
    &middot; Street addresses and common nicknames are accepted<br>
    &middot; When time expires, the full ranking is revealed with each building's height and year completed
  `
});

// Same ranking rules as NYC. Snapshot: CTBUH / Skyscraper Center, December 2026.
// WORLD_TALLEST_BONUS holds near-misses that are accepted but not counted.
// When updating, also change the item count on the home-page card.
function withCenterSpellings(str){
  return [...new Set([
    str,
    str.replace(/\bcenter\b/gi, 'centre'),
    str.replace(/\bcentre\b/gi, 'center')
  ])];
}

const WORLD_TALLEST_NAMES = WORLD_TALLEST_BUILDINGS.map(b => b.name);
const WORLD_TALLEST_INFO = Object.fromEntries(WORLD_TALLEST_BUILDINGS.map(b => [b.name, b]));
const WORLD_TALLEST_LOOKUP = {};
WORLD_TALLEST_BUILDINGS.forEach(b => {
  [b.name, ...(b.aliases || [])].forEach(k => {
    withCenterSpellings(k).forEach(v => { WORLD_TALLEST_LOOKUP[normalize(v)] = b.name; });
  });
});

const WORLD_TALLEST_BONUS_LOOKUP = {};
const WORLD_TALLEST_BONUS_NOTES = {};
WORLD_TALLEST_BONUS.forEach(b => {
  WORLD_TALLEST_BONUS_NOTES[b.name] = b.note;
  [b.name, ...(b.aliases || [])].forEach(k => {
    withCenterSpellings(k).forEach(v => { WORLD_TALLEST_BONUS_LOOKUP[normalize(v)] = b.name; });
  });
});

const worldTallestGame = new FreeRecallGame({
  id: 'worldtallest',
  title: 'Tallest Buildings in the World',
  items: WORLD_TALLEST_NAMES,
  lookup: WORLD_TALLEST_LOOKUP,
  bonusItems: WORLD_TALLEST_BONUS.map(b => b.name),
  bonusLookup: WORLD_TALLEST_BONUS_LOOKUP,
  bonusNotes: WORLD_TALLEST_BONUS_NOTES,
  duration: 8*60,
  preserveOrder: true,
  itemDetail: name => {
    const b = WORLD_TALLEST_INFO[name];
    return `${b.country} &middot; ${b.heightFt.toLocaleString('en-US')} ft &middot; ${b.year}`;
  },
  finalTitle: `Full ranking — the ${WORLD_TALLEST_NAMES.length} tallest buildings in the world, tallest first`,
  rulesHTML: `
    &middot; Name the ${WORLD_TALLEST_NAMES.length} tallest completed buildings in the world — any order<br>
    &middot; Ranked by architectural height: spires count, antennas don't<br>
    &middot; Official names, nicknames and common alternate spellings are accepted<br>
    &middot; When time expires, the full ranking is revealed with each building's country, height and year completed
  `
});
// The detail text (country + height + year) is wider than most quizzes' rows, so use the roomier results layout.
worldTallestGame.el('finalGrid').classList.add('wide-grid');

// The CN Tower appears here but not in the tallest-building quizzes because it
// isn't habitable. Prompts must be unique.
const skyscraperFactsQuiz = new MultipleChoiceQuiz({
  id: 'skyscraperfacts',
  pairs: SURPRISING_SKYSCRAPER_FACTS_QUIZ,
  questionCount: 10,
  optionCount: 4,
  duration: 8*60,
  promptLabel: "surprising skyscraper facts — which answer?",
  finalRollLabel: 'Full roll — the 10 questions in this round',
  rulesHTML: `
    &middot; 10 questions, picked at random from a pool of ${SURPRISING_SKYSCRAPER_FACTS_QUIZ.length}, on lesser-known skyscrapers and surprising facts about famous ones<br>
    &middot; Pick the correct answer from 4 options<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

const findConstellationQuiz = new FindConstellationQuiz({
  id: 'findconstellation',
  constellations: QUIZ_DATA.CONSTELLATIONS,
  stars: QUIZ_DATA.SKY_STARS
});

// Accepted alternative names for "Name the Constellation" (accents are already ignored).
const CONSTELLATION_LOOKUP = {};
QUIZ_DATA.CONSTELLATIONS.forEach(c => { CONSTELLATION_LOOKUP[normalize(c.name)] = c.name; });
Object.entries({
  'great bear':'Ursa Major', 'big dipper':'Ursa Major',
  'little bear':'Ursa Minor', 'lesser bear':'Ursa Minor', 'little dipper':'Ursa Minor',
  'southern cross':'Crux', 'northern crown':'Corona Borealis', 'northern cross':'Cygnus',
  'scorpio':'Scorpius', 'capricorn':'Capricornus', 'great dog':'Canis Major', 'greater dog':'Canis Major'
}).forEach(([alias, name]) => { CONSTELLATION_LOOKUP[normalize(alias)] = name; });

const nameConstellationQuiz = new ConstellationNameQuiz({
  id:'nameconstellation',
  states:QUIZ_DATA.CONSTELLATIONS.map(c => c.name),
  constellations:QUIZ_DATA.CONSTELLATIONS,
  stars:QUIZ_DATA.SKY_STARS,
  lookup:CONSTELLATION_LOOKUP,
  sampleSize:10,
  cfg:{
    noun:'constellation', nounPlural:'constellations', allLabel:'The constellations in this round',
    viewBox:'0 0 400 400',
    sampleNote:'10 randomly chosen constellations appear one at a time',
    highlightNote:'Each one is shown as its stars and connecting lines, enlarged to fill the frame, with north up',
    questionLabel:'which constellation is this?',
    ariaLabel:'Stars and lines of a single constellation'
  }
});

const closestCallQuiz = new ClosestCallQuiz({
  id: 'closestcall',
  questions: QUIZ_DATA.CLOSEST_CALL_QUIZ,
  lookups: { country: COUNTRY_LOOKUP, state: STATE_LOOKUP, president: PRESIDENT_LOOKUP },
  rankings: { STATE_POPULATION_RANKING },
  roundSize: 10
});

const lineUpQuiz = new LineUpQuiz({
  id: 'lineup',
  questions: QUIZ_DATA.LINE_UP_QUIZ,
  roundSize: 10
});

// "Name any ___ starting with _" (Mixed Category)
const nameAnyQuiz = (() => {
  const key = s => normalize(s).replace(/^(pope|saint|st|a) /, '');
  const entry = (id, k = key(id), name = id) => ({ id, name, letter: k[0] });
  // Categories backed by the arcade's existing alias lookups: the typed spelling sets the letter.
  const fromLookup = (label, lookup) => ({
    label,
    items: [...new Set(Object.values(lookup))].map(n => entry(n)),
    find: t => lookup[normalize(t)] ? [entry(lookup[normalize(t)], normalize(t))] : []
  });
  // Plain "Name|alias" lists.
  const fromList = (label, list, clean = key) => {
    // An alias is shown as itself when it starts with a different letter (Soccer, not Football).
    const rows = list.flatMap(row => {
      const names = row.split('|');
      return names.map(n => [clean(n), names[0], clean(n)[0] === clean(names[0])[0] ? names[0] : n]);
    });
    return {
      label,
      items: rows.map(([k, id, name]) => entry(id, k, name)),
      find: t => rows.filter(([k]) => k === clean(t)).map(([k, id, name]) => entry(id, k, name))
    };
  };
  const book = s => key(s).replace(/^(1|2|3|4|i|ii|iii|1st|2nd|3rd|first|second|third) /, '');
  const play = s => key(s).replace(/ (part )?(1|2|3|one|two|three|i|ii|iii)$/, m => / part /.test(m) ? '' : m)
    .replace(/ 8$/, ' viii').replace(/ 6$/, ' vi').replace(/ 5$/, ' v').replace(/ 4$/, ' iv').replace(/ 3$/, ' iii').replace(/ 2$/, ' ii');
  const pope = s => key(s).replace(/ ([ivx]+|\d+)(st|nd|rd|th)?$/, '');

  const surname = full => /Van Buren$/.test(full) ? 'Van Buren' : full.replace(/,? Jr\.?$/, '').split(' ').pop();
  const president = full => entry(surname(full), normalize(surname(full)));
  const presidents = {
    label: 'US president (last name)',
    items: PRESIDENT_NAMES.map(president),
    find: t => [...PRESIDENT_NAMES.filter(n => normalize(surname(n)) === normalize(t)),
                ...(PRESIDENT_LOOKUP[normalize(t)] || [])].map(president)
  };

  const lists = QUIZ_DATA.NAME_ANY_LISTS;
  return new NameAnyQuiz({
    id: 'nameany',
    duration: 5 * 60,
    categories: [
      fromList('book of the Bible', lists.bible, book),
      presidents,
      fromLookup('US state', STATE_LOOKUP),
      fromLookup('country', COUNTRY_LOOKUP),
      fromList('Shakespeare play', lists.plays, play),
      fromLookup('element', ELEMENT_LOOKUP),
      fromList('pope’s name', lists.popes, pope),
      fromList('constellation', QUIZ_DATA.CONSTELLATIONS.map(c => c.name)),
      fromList('Olympic sport', lists.olympicSports, normalize),
      // normalize, not key: "St. Louis" must count under S
      fromList('Olympic host city', lists.olympicCities, normalize)
    ]
  });
})();

/* ============================================================
  BUSINESS
============================================================ */
// Source: Fortune Global 500, 2026 edition (profits in US$ billions, mostly
// fiscal 2025). MOST_PROFITABLE_BONUS holds #21-30: accepted but not counted.
// When updating, also change the item count on the home-page card.
const PROFITABLE_NAMES = MOST_PROFITABLE_COMPANIES.map(c => c.name);
const PROFITABLE_INFO = Object.fromEntries(MOST_PROFITABLE_COMPANIES.map(c => [c.name, c]));
const buildCompanyLookup = list => Object.fromEntries(
  list.flatMap(c => [c.name, ...c.aliases].map(k => [normalize(k), c.name])));

const profitableGame = new FreeRecallGame({
  id: 'profitable',
  title: 'Most Profitable Companies',
  items: PROFITABLE_NAMES,
  lookup: buildCompanyLookup(MOST_PROFITABLE_COMPANIES),
  bonusItems: MOST_PROFITABLE_BONUS.map(c => c.name),
  bonusLookup: buildCompanyLookup(MOST_PROFITABLE_BONUS),
  bonusNotes: Object.fromEntries(MOST_PROFITABLE_BONUS.map(c => [c.name, c.note])),
  duration: 8*60,
  preserveOrder: true,
  itemDetail: name => {
    const c = PROFITABLE_INFO[name];
    return `${c.country} &middot; $${c.profit.toFixed(1)}B`;
  },
  finalTitle: `Full ranking — the ${PROFITABLE_NAMES.length} most profitable companies, biggest profit first`,
  rulesHTML: `
    &middot; Name the ${PROFITABLE_NAMES.length} most profitable companies in the world — any order<br>
    &middot; Ranked by annual profit on the 2026 Fortune Global 500 (mostly 2025 fiscal years)<br>
    &middot; State-owned companies count; common short names such as Google are accepted<br>
    &middot; Companies ranked #21–30 count as bonus answers<br>
    &middot; When time expires, the full ranking is revealed with each company's country and profit
  `
});
// Country + profit needs the roomier results layout.
profitableGame.el('finalGrid').classList.add('wide-grid');

// Tickers checked December 2026. Companies get renamed, bought and delisted,
// so re-check the list now and then.
const TICKER_ROUND = { easy: 4, medium: 3, tricky: 3 };
const tickerQuiz = new PromptQuiz({
  id: 'tickers',
  pairs: TICKER_SYMBOL_QUIZ,
  duration: 3*60,
  mode: 'text',
  fuzzy: true,
  sampleSize: Object.values(TICKER_ROUND).reduce((a, b) => a + b, 0),
  pickRound: pairs => shuffled(Object.entries(TICKER_ROUND).flatMap(([level, n]) =>
    shuffled(pairs.map((_, i) => i).filter(i => pairs[i].level === level)).slice(0, n))),
  promptLabel: 'which company trades as',
  finalRollLabel: 'This round’s tickers',
  rulesHTML: `
    &middot; 10 stock ticker symbols from a pool of ${TICKER_SYMBOL_QUIZ.length} appear one at a time<br>
    &middot; Each round mixes 4 well-known, 3 guessable and 3 tricky ones<br>
    &middot; Type the company name; common short names are accepted, and Enter forgives a small typo in longer names<br>
    &middot; Use Skip if you're stuck; the round ends when time runs out
  `
});

// Founding years, with what each company did at the start. Items are stored
// oldest first; keep years distinct within a question.
const humbleBeginningsQuiz = new LineUpQuiz({
  id: 'beginnings',
  questions: QUIZ_DATA.HUMBLE_BEGINNINGS_QUIZ,
  roundSize: 5
});
