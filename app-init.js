/* All quiz data lives in quiz data JSON files (e.g. history.json, sports.json) */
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
  ANIMAL_PUZZLES,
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
  SURPRISING_SKYSCRAPER_FACTS_QUIZ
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

/* ============================================================
   Data: English monarchs from the Norman Conquest, followed by monarchs
   of Great Britain from the Acts of Union through the present day (1066–present),
   in chronological order. William III and Mary II are listed separately because
   both were sovereign monarchs.
   ============================================================ */
const ENGLISH_MONARCH_NAMES = [...new Set(ENGLISH_MONARCH_TERMS.map(t => t[0]))];
const ENGLISH_MONARCH_LOOKUP = {};
ENGLISH_MONARCH_NAMES.forEach(name => { ENGLISH_MONARCH_LOOKUP[normalize(name)] = [name]; });
Object.keys(ENGLISH_MONARCH_ALIASES).forEach(k => { ENGLISH_MONARCH_LOOKUP[normalize(k)] = ENGLISH_MONARCH_ALIASES[k]; });

/* ============================================================
   Data: Roman emperors from Augustus through Constantine the Great
   (27 BC–AD 337), in chronological order. ROMAN_EMPEROR_NAMES is the
   full roster of 50 and serves as the distractor pool for the multiple-
   choice quiz; ROMAN_EMPEROR_CLUES holds a clue for each of the most
   famous emperors (the quiz's question pool).
   ============================================================ */
const ROMAN_EMPEROR_NAMES = [...new Set(ROMAN_EMPEROR_TERMS.map(t => t[0]))];

/* ============================================================
   Data: the major Chinese dynasties/periods in chronological order,
   from the Xia (traditional date) through the Qing (1912). Reuses the
   PresidentsRecallGame engine (ordered list + years), like the monarchs.
   ============================================================ */
const CHINESE_DYNASTY_NAMES = [...new Set(CHINESE_DYNASTY_TERMS.map(t => t[0]))];
const CHINESE_DYNASTY_LOOKUP = {};
CHINESE_DYNASTY_NAMES.forEach(name => { CHINESE_DYNASTY_LOOKUP[normalize(name)] = [name]; });
Object.keys(CHINESE_DYNASTY_ALIASES).forEach(k => { CHINESE_DYNASTY_LOOKUP[normalize(k)] = CHINESE_DYNASTY_ALIASES[k]; });

/* ============================================================
   FREE-RECALL GAME ENGINE — US PRESIDENTS VARIANT
   Like FreeRecallGame, but:
   - results stay in chronological order (not alphabetical) and show years served
   - a guess can resolve to more than one canonical name (shared last names),
     crediting every not-yet-guessed match
   - Cleveland and Trump each occupy two chronological slots but only need
     to be guessed once
   ============================================================ */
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

// Reverse of COUNTRY_ALIASES (alias -> canonical) into canonical -> [aliases],
// so each flag's pair can list every accepted nickname/abbreviation.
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

// Extra accepted spellings for state capitals (state -> [aliases]).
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

/* ============================================================
   SPORTS — PRO LEAGUE TEAM FREE RECALL QUIZZES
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

/* Bonus answers: famous or recent retired teams (sports.json *_BONUS_TEAMS).
   They don't count toward the "X / N" total and are never shown unless the
   player actually guesses one — then they appear next to the score and in the
   results grid with a "now the …" note. Same mechanic as Pluto in Name the Planets. */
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

/* ============================================================
   SPORTS — CHESS WORLD CHAMPIONS
   Reuses the PresidentsRecallGame engine (ordered list + years), like the
   monarchs. Lineage of the undisputed/classical World Champion from
   Steinitz (1886) to the present. Alekhine (two reigns) and Botvinnik
   (three reigns) appear once per reign but only need to be guessed once.
   Data lives in sports.json (CHESS_CHAMPION_TERMS / _ALIASES / _FLAGS —
   flags are flagcdn codes for each champion's FIDE federation; add one per new name). When a new
   champion is crowned, append a [name, "YEAR–present"] term, close the
   previous term's years, and add aliases — nothing else to edit
   (also update the term counts in the rules text and index.html card).
   ============================================================ */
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

// Chess Records: multiple choice, 10 random questions per round from a pool of
// CHESS_RECORDS_QUIZ (sports.json) — ratings, youngest/longest/first, and classic matches.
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

/* ============================================================
   SPORTS — CHESS: FAMOUS GAMES
   Picture-prompted quiz: each item shows an SVG board diagram of a famous
   position (caption: players, venue/year, side to move) and the player
   types the move that was actually played, in standard algebraic notation.
   Data lives in sports.json (FAMOUS_CHESS_GAMES). To add a position,
   append { name, image, game, aliases } there — name is the SAN move
   (e.g. "Qb8+"), image is the board SVG, game is a descriptive label, and
   aliases are other accepted spellings (no check symbol, "Queen b8", ...).
   Also update the item count on the index.html card.
   ============================================================ */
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

/* ============================================================
   SPORTS — CHESS: FAMOUS GAMES #2
   Second set of picture-prompted positions, same format and engine as
   "Famous Chess Games" above. Data lives in sports.json
   (FAMOUS_CHESS_GAMES_2): Légal's Mate, Lasker vs. Thomas, Réti vs.
   Tartakower, Rotlewi vs. Rubinstein and Karpov vs. Kasparov (1985).
   To add a position, append { name, image, game, aliases } there and drop
   the board SVG in images/chess/. Also update the item count on the
   index.html card.
   ============================================================ */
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

/* ============================================================
   SPORTS — CHESS: FAMOUS GAMES #3
   Third set of picture-prompted positions, same format and engine as
   "Famous Chess Games" above. Data lives in sports.json
   (FAMOUS_CHESS_GAMES_3): Levitsky vs. Marshall (Gold Coins Game, 1912),
   Zukertort vs. Blackburne (1883), Steinitz vs. von Bardeleben (1895)
   and Paulsen vs. Morphy (1857).
   To add a position, append { name, image, game, aliases } there and drop
   the board SVG in images/chess/. Also update the item count on the
   index.html card.
   ============================================================ */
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

/* ============================================================
   SPORTS — CHESS: FAMOUS GAMES #4
   Third set of picture-prompted positions, same format and engine as
   "Famous Chess Games" above. Data lives in sports.json
   (FAMOUS_CHESS_GAMES_4): Aronian vs. Anand (2013), Wei Yi vs. Bruzón
   Batista (2015), Carlsen vs. Nepomniachtchi (2021, Game 6) and
   Bai Jinshi vs. Ding Liren (2017).
   To add a position, append { name, image, game, aliases } there and drop
   the board SVG in images/chess/. Also update the item count on the
   index.html card.
   ============================================================ */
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

/* ============================================================
   SPORTS — BIG 4 ON THE MAP (MINEFIELD)
   Click every US state / Canadian province with at least one NBA, NFL,
   MLB or NHL team; one wrong click ends the game. Team locations live in
   sports.json (BIG4_TEAM_REGIONS; DC is a safe bonus in BIG4_BONUS_REGIONS).
   If a team relocates, move it between regions there — nothing else to edit.
   ============================================================ */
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

/* ============================================================
   SPORTS — SPOT THE REAL TEAM (timed minefield)
   Four team names per question: one real NBA/NFL/NHL/MLB team, three
   invented ones. The real team is drawn at random from all teams in
   NBA_TEAMS / NFL_TEAMS / NHL_TEAMS / MLB_TEAMS, so a new or relocated
   team is picked up automatically. Fakes get harder every
   `questionsPerLevel` questions (5 tiers — see FakeTeamFactory in
   game-engines.js). All fake-name ingredients (nicknames, extra cities,
   the blacklist of defunct/other-league teams) live in REAL_TEAM_QUIZ
   in sports.json.
   ============================================================ */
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
   US STATES SHOWCASE — REGISTRY
   ============================================================
   To add a new state quiz:
     1. Add a `const XYZ_TRIVIA = [ {q, accepted, display}, ... ]`
        array above (or anywhere before this block) — same JSON-array
        shape as the existing ones.
     2. Add ONE entry to STATE_SHOWCASE_QUIZZES below.
   That's it. The home-page card, its alphabetical position, the
   screen markup, the mount point, the rules text, and the
   TriviaQuiz instance are all generated automatically just below.

   Fields:
     id        - unique, no spaces (used for URL-free screen id)
     state     - state name, used for sorting + default rules text
     subtitle  - short flavor text for the card title, e.g.
                 state "Alaska" + subtitle "Frontier Facts"
                 -> card reads "Alaska: Frontier Facts"
     questions - the JSON question array (KEEP this format)
   ============================================================ */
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

/* ---- generator: turns the registry above into cards + screens + quizzes ---- */
const stateShowcaseQuizInstances = initStateShowcase(STATE_SHOWCASE_QUIZZES);

/* ============================================================
   CANADA PROVINCES SHOWCASE — REGISTRY
   ============================================================
   Same pattern as the US States Showcase above. To add a new
   province/territory quiz:
     1. Add a `const XYZ_TRIVIA = [ {q, accepted, display}, ... ]`
        array above (or anywhere before this block) — same JSON-array
        shape as the existing ones.
     2. Add ONE entry to CANADA_SHOWCASE_QUIZZES below.
   That's it. The home-page card, its alphabetical position, the
   screen markup, the mount point, the rules text, and the
   TriviaQuiz instance are all generated automatically just below.

   Fields:
     id        - unique, no spaces (used for URL-free screen id)
     state     - province/territory name, used for sorting + default
                 rules text
     subtitle  - short flavor text for the card title, e.g.
                 state "Yukon" + subtitle "North of 60"
                 -> card reads "Yukon: North of 60"
     questions - the JSON question array (KEEP this format)
   ============================================================ */
const CANADA_SHOWCASE_QUIZZES = [
  { id: 'alberta',      state: 'Alberta',       subtitle: 'Wild Rose Wisdom',          questions: ALBERTA_TRIVIA },
  { id: 'newbrunswick', state: 'New Brunswick', subtitle: 'Fundy Facts',               questions: NEW_BRUNSWICK_TRIVIA },
  { id: 'ontario',      state: 'Ontario',       subtitle: 'Trillium Trivia',           questions: ONTARIO_TRIVIA },
  { id: 'quebec',       state: 'Quebec',        subtitle: 'Je Me Souviens',            questions: QUEBEC_TRIVIA },
  { id: 'yukon',        state: 'Yukon',         subtitle: 'North of 60',               questions: YUKON_TRIVIA },
];

/* ---- generator: turns the registry above into cards + screens + quizzes ---- */
const canadaShowcaseQuizInstances = initCanadaShowcase(CANADA_SHOWCASE_QUIZZES);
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
  items: RIVER_NAMES,            // already sorted longest -> shortest
  lookup: RIVER_LOOKUP,
  duration: 5*60,
  preserveOrder: true,           // keep results sorted by length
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

// Multiple-choice quiz: 10 random clues per round, drawn from the clues for the
// most famous emperors. Distractors come from the full roster of 50 real
// emperors, so every option is a genuine Roman emperor.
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

// Multiple-choice quiz: 10 random questions per round, drawn from a pool in
// history.json (ANCIENT_EGYPT_QUIZ). Unlike the quizzes above, the questions
// span unrelated subjects (pyramids, the Sphinx, Ramesses II, Tutankhamun,
// Cleopatra, ...), so there is no shared distractor pool — each question
// carries its own hand-written distractors.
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
    &middot; Questions cover a variety of subjects and themes related to Anicent Egypt<br>
    &middot; No skipping: keep picking until you find the right one, but only first-try answers score<br>
    &middot; The round ends when you finish all 10 or time runs out
  `
});

/* ============================================================
   SCIENCE — PERIODIC TABLE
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

// Full element names, in atomic-number order (ELEMENTS is already ordered
// H=1 through Og=118), used both as the free-recall item list and to keep
// the results grid in atomic-number order instead of alphabetical.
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

// Multiple-choice "Guess the element": 10 random clues per round, drawn from
// ELEMENT_HINTS. Any clue that spells out its own answer (e.g. a Na clue that
// says "sodium") is skipped automatically, so no question gives itself away.
const ELEMENT_GUESS_PAIRS = Object.keys(ELEMENT_HINTS)
  .filter(symbol => ELEMENT_NAMES[symbol] &&
    !ELEMENT_HINTS[symbol].toLowerCase().includes(ELEMENT_NAMES[symbol].answer.toLowerCase()))
  .map(symbol => ({ prompt: ELEMENT_HINTS[symbol], answer: ELEMENT_NAMES[symbol].answer }));

const elementGuessQuiz = new MultipleChoiceQuiz({
  id: 'elementguess',
  pairs: ELEMENT_GUESS_PAIRS,
  questionCount: 10,
  // Distractors come from all 118 real elements, so every option is a genuine element.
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

// Elementary Puzzles (id: 'elemoji') — wordplay / emoji puzzles for the elements. Each puzzle is a line of
// emoji plus a short clue (ELEMOJI_PUZZLES in science.json) that mixes wordplay,
// science, geography, history and pop culture; the player types the element's
// name. Answers and accepted spellings come from ELEMENT_NAMES, so "Aluminium",
// "Sulphur" etc. are accepted automatically, and one typo is forgiven on long
// names (fuzzy). Each round draws 15 random puzzles; the Hint button reveals the
// first letter, the length and the symbol.
// To add a puzzle, append { symbol, emoji, clue } to ELEMOJI_PUZZLES. Keep the
// element's own name out of the clue.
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

// Mendeleev's Gaps — a periodic-table grid with one element's cell highlighted at a time.
// Reuses StateMapQuiz: the loader builds one rectangular "feature" per element (18-column
// layout, lanthanides/actinides in the detached rows below) and a tiny path generator.
// Cells carry no symbols or numbers — position in the table is the clue — but group and
// period numbers are drawn around the edge to help players orient.
function buildTableCells(){
  // returns [{z, row, col}] for all 118 elements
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
  fill(57,71,9,3); // lanthanides La–Lu
  fill(89,103,10,3); // actinides Ac–Lr
  return out;
}
function makeTableLoader(mapId){
  return async () => {
    const S = 54, X0 = 26, Y0 = 26, GAP = 0.5; // cell size, left/top margin, gap before f-block rows
    const yOf = row => Y0 + (row - 1 + (row >= 9 ? GAP : 0)) * S;
    const xOf = col => X0 + (col - 1) * S;
    const features = buildTableCells().map(({ z, row, col }) => ({
      type:'Feature', properties:{ name:ELEMENT_FULL_NAMES[z - 1] }, cell:{ x:xOf(col), y:yOf(row) }
    }));
    const path = f => { const { x, y } = f.cell; return `M${x},${y}h${S}v${S}h${-S}z`; };
    path.bounds = f => [[f.cell.x, f.cell.y], [f.cell.x + S, f.cell.y + S]];
    // Axis labels: groups 1-18 across the top, periods 1-7 down the left, f-block row markers.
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

// Find the Element — the reverse of "On the Table": given an element's name,
// click its cell on the (blank) periodic table. Reuses FindStateQuiz with the same grid.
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

/* ============================================================
   SCIENCE — OUTER SPACE
   ============================================================ */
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

// Trimmed to the 10 most recognizable/distinctive moons — the four Galileans,
// the two closest inner moons, and four irregular moons with the most
// memorable claims to fame — so every clue points to a well-known fact
// rather than obscure trivia.
const MOON_QUIZ_NAMES = [
  'Io', 'Europa', 'Ganymede', 'Callisto',
  'Metis', 'Amalthea',
  'Himalia', 'Valetudo', 'Pasiphae', 'Sinope'
];

const moonsQuiz = new MultipleChoiceQuiz({
  id: 'moons',
  pairs: MOON_QUIZ_NAMES.map(name => ({ prompt: JUPITER_MOON_HINTS[name], answer: name })),
  // Distractors come from the full list of real Jupiter moons, so all 4
  // options on every question are genuine moons of Jupiter.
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

// Each moon's canonical display string bakes in its diameter and parent
// planet (e.g. "Ganymede — 5,268 km — orbits Jupiter"), so the same string
// used for scoring/lookup is also what's shown in "guessed so far" and in
// the final results grid — no changes needed to FreeRecallGame itself.
// LARGEST_MOONS is already ordered largest to smallest; preserveOrder
// keeps that order in both lists instead of re-sorting alphabetically.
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

/* ============================================================
   SCIENCE — BOTANY: NAME THE CACTUS
   Picture-prompted quiz: each item shows an illustration (image path
   from CACTI in science.json) and the player types the cactus's name.
   To add a cactus, append { name, image, aliases } to CACTI.
   ============================================================ */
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

/* ============================================================
   SCIENCE — ANIMALS: LARGEST LIVING ANIMALS
   Trivia quiz with one question per animal (LARGEST_ANIMALS_TRIVIA in
   science.json): whale, elephant, giraffe, rhino, hippo, ostrich, gaur,
   crocodile, polar bear, anaconda, gorilla and kangaroo. Each entry is
   { q, accepted, display } like the other trivia quizzes. To add an
   animal, append one more entry to that array.
   ============================================================ */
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

/* ============================================================
   SCIENCE — BOTANY: RECORD-BREAKING PLANTS
   Trivia quiz (RECORD_PLANTS_TRIVIA in science.json), same format as
   Largest Living Animals.
   ============================================================ */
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

/* ============================================================
   SCIENCE — ANIMALS: FASTEST ANIMALS
   Multiple-choice quiz: 10 random questions per round, drawn from
   FASTEST_ANIMALS_QUIZ in science.json. Each question is a clue about
   one record-setting animal and carries its own hand-written
   distractors, like the Ancient Egypt quiz. To add a question, append
   { label, prompt, answer, distractors: [3] } to that array.
   ============================================================ */
const fastestAnimalsQuiz = new MultipleChoiceQuiz({
  id: 'fastestanimals',
  pairs: FASTEST_ANIMALS_QUIZ,   // [{ label, prompt, answer, distractors: [3] }, ...]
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

/* ============================================================
   SCIENCE — ANIMALS: EMOJI SAFARI
   Wordplay puzzles for animals, built on the same engine as Elementary
   Puzzles. Each puzzle is a line of emoji plus a short clue (ANIMAL_PUZZLES in
   science.json) that mixes rebuses, puns/homophones and references to pop
   culture, geography or history; the player types the animal's name.
   Each round draws 15 random puzzles; typed answers are forgiven one typo on
   long names (fuzzy), and the Hint button reveals the kind of animal, its
   first letter and its length.
   To add a puzzle, append { answer, aliases?, kind, emoji, clue } to
   ANIMAL_PUZZLES. Keep the animal's own name (and any alias) out of the clue,
   and keep every emoji line unique (results are keyed by it).
   ============================================================ */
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

/* ============================================================
   HISTORY — ANCIENT CIVILIZATIONS: 7 WONDERS OF THE ANCIENT WORLD
   Picture-prompted quiz: each item shows an illustration (image path
   from ANCIENT_WONDERS in history.json) and the player types the
   wonder's name. To add a wonder, append { name, image, aliases }.
   ============================================================ */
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

/* ============================================================
   GENERAL KNOWLEDGE — CATEGORY CONNECTORS — REGISTRY
   ============================================================
   Each quiz set pairs two clues from unrelated categories that both
   point to the same unique answer (e.g. a mythology clue and a
   business clue that both mean "Nike"). The two clues are joined
   into one prompt string with a real line break between them.

   To add a new Category Connectors quiz, add ONE entry — with any
   id and any title — to CONNECTORS_QUIZZES in connectors.json.
   That's it. The home-page card, the quiz-set count, the screen
   markup, the mount point, and the PromptQuiz instance are all
   generated automatically by initConnectorsShowcase() (defined in
   index.html), so nothing here or in index.html needs to change.
   ============================================================ */
const connectorsQuizInstances = initConnectorsShowcase(CONNECTORS_QUIZZES);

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

// On the Map: Famous Waterfalls — click the named waterfall on a world map; the country is revealed after each guess.
// Waterfalls (with their countries) live in geography.json (FAMOUS_WATERFALLS).
const waterfallMapQuiz = new FindWaterfallQuiz({ id:'waterfallmap', waterfalls:FAMOUS_WATERFALLS });

// Ancient Greece: Where Did It Happen? — clue = historical event, answer = its location dot.
// Places and clues live in history.json (ANCIENT_GREECE_MAP); each round asks 15 random places.
const ancientGreeceMapQuiz = new FindEventQuiz({ id:'ancientgreecemap', places:ANCIENT_GREECE_MAP, rounds:15 });

// On the Map: World — 20 random countries per round. World-atlas names differ
// from our canonical names for a handful of countries, so map those explicitly;
// anything that still can't be matched is drawn but never quizzed.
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

// Find the Country — quizzes every country in COUNTRIES (the same 193 as "Countries of the World").
// The 50m atlas uses a few different names from the 110m one; Somaliland and Northern Cyprus are
// de-facto parts of Somalia / Cyprus for this quiz. Tuvalu has no shape in the atlas, so it gets a dot.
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

// On the Map: World — Outline. Same 20-random-country round, but only the target's outline is
// shown, scaled to fill the same square. Reuses the 50m atlas and name fixes from Find the Country
// (so small countries have usable detail); Somaliland / N. Cyprus are merged into Somalia / Cyprus.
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

// Airport Codes: a pool of 28 well-known airports (general-knowledge.json), 7 picked at random
// each round. The airport name + city/country is shown; type the 3-letter IATA code.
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

// Famous Airports: multiple choice, 10 random questions per round from a pool of
// FAMOUS_AIRPORTS_QUIZ (general-knowledge.json) — records, landmarks and historic events.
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

// Ancient Civilizations: Lost Worlds of the Americas — Maya, Aztec, Inca & beyond.
// Questions live in history.json (ANCIENT_AMERICAS_TRIVIA).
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

/* ============================================================
   HISTORY — 20TH CENTURY EVENTS: GUESS THE DECADE
   Multiple choice: a historic event is described and the player picks the
   decade (1900s–1990s) it happened in. Data lives in
   quizData/20th-century-events.json (GUESS_THE_DECADE_QUIZ). Each entry
   has per-question distractors in the JSON, but they are no longer used:
   every question now offers all ten decades via `fixedOptions`. To add a question, append
   { label, prompt, answer, distractors: [3] } to that array (label is the
   short name + year shown on the results screen).
   ============================================================ */
const guessDecadeQuiz = new MultipleChoiceQuiz({
  id: 'guessdecade',
  pairs: GUESS_THE_DECADE_QUIZ,   // [{ label, prompt, answer: "1960s", distractors: [3] }, ...]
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

/* ============================================================
   HISTORY — 20TH CENTURY EVENTS: WORLD WAR II BATTLES & EVENTS
   Multiple choice (same mechanics as Ancient Egypt): each question has its
   own hand-written distractors. Data lives in
   quizData/20th-century-events.json (WW2_BATTLES_QUIZ). To add a question,
   append { label, prompt, answer, distractors: [3] } to that array.
   ============================================================ */
const ww2BattlesQuiz = new MultipleChoiceQuiz({
  id: 'ww2battles',
  pairs: WW2_BATTLES_QUIZ,   // [{ label, prompt, answer, distractors: [3] }, ...]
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

/* ============================================================
   HISTORY — 20TH CENTURY EVENTS: MODERN INVENTIONS
   Trivia quiz (same mechanics as Lost Worlds of the Americas): each clue
   gives a lesser-known fact plus the inventor and year; the player types
   the invention. Questions live in quizData/20th-century-events.json
   (MODERN_INVENTIONS_TRIVIA) as { q, accepted, display }. To add one,
   append another entry there (accepted = lowercase alternate names).
   ============================================================ */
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

/* ============================================================
   SKYSCRAPERS — TALLEST BUILDINGS IN NYC (world quiz follows below)
   Free recall: name the 15 tallest buildings in New York City, in any
   order. Ranked by architectural height (spires count, antennas don't),
   completed buildings only. Data lives in quizData/skyscrapers.json
   (NYC_TALLEST_BUILDINGS), already ordered tallest -> shortest, as
   { name, heightFt, year, aliases }. The Chrysler Building and New York Times
   Building tie for 12th (1,046 ft); #16 (One57, 1,004 ft) is a clear 27 ft
   behind the cut-off. Each name is the building's best-known name, not its
   street address — addresses live in aliases and are still accepted. To update the ranking (e.g. when a
   new supertall opens), edit that array and the "15 items" tag on the
   home-page card; the rules and score total follow the array length.
   ============================================================ */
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
  preserveOrder: true,           // keep results sorted tallest -> shortest
  itemDetail: name => `${NYC_TALLEST_INFO[name].heightFt.toLocaleString('en-US')} ft &middot; ${NYC_TALLEST_INFO[name].year}`,
  finalTitle: `Full ranking — the ${NYC_TALLEST_NAMES.length} tallest buildings in NYC, tallest first`,
  rulesHTML: `
    &middot; Name the ${NYC_TALLEST_NAMES.length} tallest completed buildings in New York City — any order<br>
    &middot; Ranked by architectural height: spires count, antennas don't<br>
    &middot; Street addresses and common nicknames are accepted<br>
    &middot; When time expires, the full ranking is revealed with each building's height and year completed
  `
});

/* ============================================================
   SKYSCRAPERS — TALLEST BUILDINGS IN THE WORLD
   Free recall: name the 20 tallest completed buildings in the world, in
   any order. Same ranking rules as the NYC quiz (architectural height:
   spires count, antennas don't; completed buildings only). Data lives in
   quizData/skyscrapers.json (WORLD_TALLEST_BUILDINGS), already ordered
   tallest -> shortest, as { name, country, heightFt, year, aliases }.
   The two Guangzhou/Tianjin CTF towers tie for 8th (both 530 m).
   Ranking snapshot: CTBUH / Skyscraper Center, December 2026.

   WORLD_TALLEST_BONUS holds near-misses that are accepted as bonus
   answers (never counted in the total, never revealed unless guessed) so
   a famous building just outside the cut-off doesn't read as "not
   recognized" — currently the Petronas Towers, 0.2 m short of #20.

   To update the ranking (e.g. when a new megatall opens), edit those
   arrays and the "20 items" tag on the home-page card; the rules and
   score total follow the array length.

   Both "center" and "centre" spellings are accepted for every name and
   alias automatically (see withCenterSpellings), so the JSON only needs
   one spelling of each.
   ============================================================ */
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
  preserveOrder: true,           // keep results sorted tallest -> shortest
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

/* ============================================================
   SKYSCRAPERS — SURPRISING SKYSCRAPER FACTS
   Multiple choice (same mechanics as Ancient Egypt / Famous Airports):
   10 random questions per round, drawn from a pool in
   quizData/skyscrapers.json (SURPRISING_SKYSCRAPER_FACTS_QUIZ). Each
   question is about a lesser-known skyscraper or a lesser-known fact
   about a famous one (including the CN Tower, which the tallest-building
   quizzes leave out because it isn't habitable) and carries its own
   hand-written distractors. To add a question, append
   { label, prompt, answer, distractors: [3] } to that array (label is
   the short name shown on the results screen; prompts must be unique).
   ============================================================ */
const skyscraperFactsQuiz = new MultipleChoiceQuiz({
  id: 'skyscraperfacts',
  pairs: SURPRISING_SKYSCRAPER_FACTS_QUIZ,   // [{ label, prompt, answer, distractors: [3] }, ...]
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

/* ============================================================
   MIXED CATEGORY — Closest Call (data: quizData/mixed-category.json)
   ============================================================ */
const closestCallQuiz = new ClosestCallQuiz({
  id: 'closestcall',
  questions: QUIZ_DATA.CLOSEST_CALL_QUIZ,
  lookups: { country: COUNTRY_LOOKUP, state: STATE_LOOKUP, president: PRESIDENT_LOOKUP },
  rankings: { STATE_POPULATION_RANKING },
  roundSize: 10
});
