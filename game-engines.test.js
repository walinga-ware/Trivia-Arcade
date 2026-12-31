/**
 * Unit tests for the pure helpers and the core game-engine classes in
 * game-engines.js. Focuses on scoring/matching logic (the parts most
 * likely to break silently), not DOM styling or presentation.
 */

const {
  normalize,
  fmtTime,
  minutesLabel,
  shuffled,
  fmtPopWorld,
  fmtPop,
  fmtPopCA,
  fmtElev,
  fmtLen,
  sharePercent,
  shareEmoji,
  buildShareText,
  withinOneEdit,
  FreeRecallGame,
  MinefieldQuiz,
  PromptQuiz,
  CountryOutlineQuiz,
  Big4MapQuiz,
  RealTeamQuiz,
} = require('./game-engines');

/* ============================================================
   Helpers
   ============================================================ */
describe('normalize', () => {
  test('lowercases and trims', () => {
    expect(normalize('  France  ')).toBe('france');
  });

  test('strips accents/diacritics', () => {
    expect(normalize('Curaçao')).toBe('curacao');
    expect(normalize('Côte d\u2019Ivoire')).toBe('cote divoire');
  });

  test('strips common leading political-entity words', () => {
    expect(normalize('The Bahamas')).toBe('bahamas');
    expect(normalize('Republic of Ireland')).toBe('ireland');
    expect(normalize('Kingdom of Spain')).toBe('spain');
    expect(normalize('State of Palestine')).toBe('palestine');
    // Note: the regex only strips the bare word "federation" (not "federation of"),
    // so a leading "of " is left behind here — documenting current behavior.
    expect(normalize('Federation of Micronesia')).toBe('of micronesia');
  });

  test('removes punctuation and collapses separators/whitespace', () => {
    expect(normalize("Cote-d'Ivoire")).toBe('cote divoire');
    expect(normalize('U.S.A.')).toBe('usa');
    expect(normalize('New   York')).toBe('new york');
    expect(normalize('São_Tomé')).toBe('sao tome');
  });
});

describe('fmtTime', () => {
  test('formats seconds as m:ss', () => {
    expect(fmtTime(65)).toBe('1:05');
    expect(fmtTime(600)).toBe('10:00');
    expect(fmtTime(5)).toBe('0:05');
  });

  test('clamps negative values to zero instead of going negative', () => {
    expect(fmtTime(-5)).toBe('0:00');
  });
});

describe('minutesLabel', () => {
  test('pluralizes correctly', () => {
    expect(minutesLabel(60)).toBe('1 minute');
    expect(minutesLabel(120)).toBe('2 minutes');
  });

  test('rounds to the nearest minute', () => {
    expect(minutesLabel(150)).toBe('3 minutes'); // 2.5 -> rounds up
    expect(minutesLabel(0)).toBe('0 minutes');
  });
});

describe('shuffled', () => {
  test('returns an array with the same elements', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffled(input);
    expect(result).toHaveLength(input.length);
    expect(result.slice().sort()).toEqual(input.slice().sort());
  });

  test('does not mutate the original array', () => {
    const input = [1, 2, 3, 4, 5];
    const copy = input.slice();
    shuffled(input);
    expect(input).toEqual(copy);
  });
});

describe('population/measurement formatters', () => {
  test('fmtPopWorld uses B/M/K thresholds', () => {
    expect(fmtPopWorld(1.4e9)).toBe('1.40B');
    expect(fmtPopWorld(25e6)).toBe('25.0M');
    expect(fmtPopWorld(500e3)).toBe('500K');
  });

  test('fmtPop rounds to whole millions', () => {
    expect(fmtPop(39.5e6)).toBe('40M');
  });

  test('fmtPopCA switches between M and K', () => {
    expect(fmtPopCA(2.3e6)).toBe('2.3M');
    expect(fmtPopCA(800e3)).toBe('800K');
  });

  test('fmtElev and fmtLen add units with thousands separators', () => {
    expect(fmtElev(8849)).toBe('8,849 m');
    expect(fmtLen(1200)).toBe('1,200 km');
  });
});

/* ============================================================
   Shared DOM fixture helpers for the class-based engines
   ============================================================ */
function addScreenDiv() {
  const div = document.createElement('div');
  div.id = 'dynamic-screens';
  document.body.appendChild(div);
  return div;
}

function mountDiv(id) {
  const div = document.createElement('div');
  div.id = `${id}-mount`;
  document.body.appendChild(div);
  return div;
}

// Finishing a round with a perfect score fires launchConfetti() (wired up by
// wireShare -> wireConfetti). jsdom has no canvas 2D context and no matchMedia,
// so the real animation would throw. Every test therefore runs as a player who
// prefers reduced motion, which makes launchConfetti() return before it touches
// the canvas. (Also keeps its module-level `confettiRunning` flag from leaking
// between tests.)
function stubReducedMotion(matches = true) {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: matches && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
}

beforeEach(() => {
  stubReducedMotion();
  addScreenDiv();
});

afterEach(() => {
  document.body.innerHTML = '';
  jest.useRealTimers();
});

/* ============================================================
   FreeRecallGame
   ============================================================ */
describe('FreeRecallGame', () => {
  function makeGame(overrides = {}) {
    mountDiv('recall');
    return new FreeRecallGame({
      id: 'recall',
      title: 'Name the countries',
      items: ['France', 'Germany', 'Italy'],
      lookup: { france: 'France', germany: 'Germany', italy: 'Italy' },
      duration: 120,
      rulesHTML: '',
      finalTitle: 'All countries',
      ...overrides,
    });
  }

  test('a correct guess is recorded and reported', () => {
    const game = makeGame();
    game.start();
    game.el('guess').value = 'france';
    game.submit();

    expect(game.guessed.has('France')).toBe(true);
    expect(game.el('feedback').textContent).toMatch(/France.*correct/);
  });

  test('an unrecognized guess is rejected without being counted', () => {
    const game = makeGame();
    game.start();
    game.el('guess').value = 'Atlantis';
    game.submit();

    expect(game.guessed.size).toBe(0);
    expect(game.el('feedback').textContent).toMatch(/not recognized/);
  });

  test('a repeated correct guess is flagged as a duplicate, not double-counted', () => {
    const game = makeGame();
    game.start();
    game.el('guess').value = 'France';
    game.submit();
    game.el('guess').value = 'france'; // same answer, different casing
    game.submit();

    expect(game.guessed.size).toBe(1);
    expect(game.el('feedback').textContent).toMatch(/already got/);
  });

  test('bonus items count separately from the main total', () => {
    const game = makeGame({
      bonusItems: ['Pluto'],
      bonusLookup: { pluto: 'Pluto' },
    });
    game.start();
    game.el('guess').value = 'pluto';
    game.submit();

    expect(game.guessedBonus.has('Pluto')).toBe(true);
    expect(game.guessed.size).toBe(0);
    expect(game.running).toBe(true); // bonus-only guesses don't end the round
  });

  test('guessing every item ends the round automatically', () => {
    const game = makeGame();
    game.start();
    ['france', 'germany', 'italy'].forEach((g) => {
      game.el('guess').value = g;
      game.submit();
    });

    expect(game.running).toBe(false);
    expect(game.el('finalScoreLine').textContent).toMatch(/3 of 3/);
  });

  test('reset clears progress and returns to the intro screen', () => {
    const game = makeGame();
    game.start();
    game.el('guess').value = 'france';
    game.submit();
    game.reset();

    expect(game.guessed.size).toBe(0);
    expect(game.running).toBe(false);
    expect(game.el('intro').style.display).toBe('block');
  });
});

/* ============================================================
   MinefieldQuiz (strict descending-order elimination game)
   ============================================================ */
describe('MinefieldQuiz', () => {
  function makeQuiz() {
    mountDiv('mine');
    const items = [
      ['California', 39_000_000],
      ['Texas', 29_000_000],
      ['Florida', 21_000_000],
    ];
    const lookup = {
      california: 'California',
      texas: 'Texas',
      florida: 'Florida',
    };
    return new MinefieldQuiz({ id: 'mine', items, lookup, rulesHTML: '' });
  }

  test('guessing the next item in order advances the rank', () => {
    const quiz = makeQuiz();
    quiz.start();
    quiz.el('guess').value = 'california';
    quiz.submit();

    expect(quiz.nextIndex).toBe(1);
    expect(quiz.guessedSoFar).toHaveLength(1);
    expect(quiz.running).toBe(true);
  });

  test('guessing out of order ends the round immediately', () => {
    const quiz = makeQuiz();
    quiz.start();
    quiz.el('guess').value = 'texas'; // should have been California first
    quiz.submit();

    expect(quiz.running).toBe(false);
    expect(quiz.guessedSoFar).toHaveLength(0);
    expect(quiz.el('finalScoreLine').textContent).toMatch(/0 of 3/);
  });

  test('completing every item in order ends with a perfect-run message', () => {
    const quiz = makeQuiz();
    quiz.start();
    ['california', 'texas', 'florida'].forEach((g) => {
      quiz.el('guess').value = g;
      quiz.submit();
    });

    expect(quiz.running).toBe(false);
    expect(quiz.el('finalScoreLine').textContent).toMatch(/Perfect run/);
  });

  test('giving up ends the round without penalizing what was already found', () => {
    const quiz = makeQuiz();
    quiz.start();
    quiz.el('guess').value = 'california';
    quiz.submit();
    quiz.giveUp();

    expect(quiz.running).toBe(false);
    expect(quiz.el('finalScoreLine').textContent).toMatch(/stopped after 1 of 3/);
  });
});

/* ============================================================
   PromptQuiz (prompt/answer pairs, e.g. state -> abbreviation)
   ============================================================ */
/* ============================================================
   withinOneEdit (typo forgiveness for fuzzy PromptQuizzes)
   ============================================================ */
describe('withinOneEdit', () => {
  test('identical strings match', () => {
    expect(withinOneEdit('hydrogen', 'hydrogen')).toBe(true);
    expect(withinOneEdit('', '')).toBe(true);
  });

  test('one substituted letter matches', () => {
    expect(withinOneEdit('hydrogan', 'hydrogen')).toBe(true);
  });

  test('one missing or extra letter matches, in either direction', () => {
    expect(withinOneEdit('sodim', 'sodium')).toBe(true);   // missing
    expect(withinOneEdit('sodium', 'sodim')).toBe(true);   // extra
    expect(withinOneEdit('heliumm', 'helium')).toBe(true); // extra at the end
    expect(withinOneEdit('elium', 'helium')).toBe(true);   // missing at the start
  });

  test('one swapped adjacent pair matches', () => {
    expect(withinOneEdit('cabron', 'carbon')).toBe(true);
    expect(withinOneEdit('ba', 'ab')).toBe(true);
  });

  test('two edits do not match', () => {
    expect(withinOneEdit('carbxx', 'carbon')).toBe(false);  // two substitutions
    expect(withinOneEdit('nitrgn', 'nitrogen')).toBe(false); // two deletions
  });

  test('swapping letters that are not adjacent does not match', () => {
    expect(withinOneEdit('abc', 'cba')).toBe(false);
  });

  test('strings whose lengths differ by more than one never match', () => {
    expect(withinOneEdit('tin', 'tinny')).toBe(false);
    expect(withinOneEdit('', 'ab')).toBe(false);
  });

  test('completely different strings do not match', () => {
    expect(withinOneEdit('gold', 'iron')).toBe(false);
  });
});

describe('PromptQuiz', () => {
  function makeQuiz(overrides = {}) {
    mountDiv('prompt');
    const pairs = [
      { prompt: 'California', answer: 'CA' },
      { prompt: 'Texas', answer: 'TX' },
    ];
    return new PromptQuiz({
      id: 'prompt',
      pairs,
      duration: 60,
      rulesHTML: '',
      promptLabel: 'state',
      finalRollLabel: 'All states',
      mode: 'short',
      maxLength: 2,
      ...overrides,
    });
  }

  test('a correct answer increments the score and advances the queue', () => {
    jest.useFakeTimers();
    const quiz = makeQuiz();
    quiz.start();
    const before = quiz.queue.length;
    quiz.el('guess').value = quiz.currentPair().answer;
    quiz.checkAnswer(true);

    expect(quiz.score).toBe(1);
    expect(quiz.queue).toHaveLength(before - 1);
  });

  test('aliases are accepted as correct answers', () => {
    jest.useFakeTimers();
    const quiz = makeQuiz({
      pairs: [{ prompt: 'Capital of France', answer: 'Paris', aliases: ['Paris, France'] }],
      mode: 'text',
    });
    quiz.start();
    quiz.el('guess').value = 'paris, france';
    quiz.checkAnswer(true);

    expect(quiz.score).toBe(1);
  });

  test('skip sends the current prompt to the back of the queue instead of dropping it', () => {
    const quiz = makeQuiz();
    quiz.start();
    const first = quiz.currentPair();
    quiz.skip();

    expect(quiz.queue).toHaveLength(2);
    expect(quiz.pairs[quiz.queue[quiz.queue.length - 1]]).toBe(first);
    expect(quiz.currentPair()).not.toBe(first);
  });

  test('an incorrect answer submitted via Enter is rejected without advancing', () => {
    jest.useFakeTimers();
    const quiz = makeQuiz();
    quiz.start();
    const before = quiz.queue.length;
    quiz.el('guess').value = 'ZZ';
    quiz.checkAnswer(true);

    expect(quiz.score).toBe(0);
    expect(quiz.queue).toHaveLength(before);
    expect(quiz.el('feedback').textContent).toMatch(/Not quite/);
  });

  test('answering every pair ends the round with a full score line', () => {
    jest.useFakeTimers();
    const quiz = makeQuiz();
    quiz.start();
    while (quiz.running) {
      quiz.el('guess').value = quiz.currentPair().answer;
      quiz.checkAnswer(true);
      jest.runOnlyPendingTimers(); // flush the setTimeout that advances showPrompt()
    }

    expect(quiz.el('finalScoreLine').textContent).toMatch(/2 of 2 correct \(100%\)/);
  });
});

/* ============================================================
   CountryOutlineQuiz (puzzle-piece map quiz)
   The engine expects global `d3` and `topojson`. We use the real d3
   geometry code (so projection/fitting is genuinely exercised) but
   stub the network fetch and the TopoJSON decode with synthetic
   countries built from small squares.
   ============================================================ */
describe('CountryOutlineQuiz', () => {
  const realD3 = require('d3');
  const flush = () => new Promise((r) => setTimeout(r, 0));

  // Clockwise ring in lon/lat (the winding d3 treats as "inside").
  // Edges are densified (like real country data) so great-circle edges don't bulge
  // past the fitted bounds the way a bare 4-vertex square would.
  const ring = (lon, lat, s) => {
    const corners = [[lon, lat], [lon, lat + s], [lon + s, lat + s], [lon + s, lat], [lon, lat]];
    const out = [];
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = corners[i], [x1, y1] = corners[i + 1];
      for (let k = 0; k < 20; k++) out.push([x0 + ((x1 - x0) * k) / 20, y0 + ((y1 - y0) * k) / 20]);
    }
    out.push(corners[4]);
    return out;
  };
  const poly = (lon, lat, s) => [ring(lon, lat, s)];
  const country = (name, ...squares) => ({
    type: 'Feature',
    properties: { name },
    geometry: squares.length === 1
      ? { type: 'Polygon', coordinates: poly(...squares[0]) }
      : { type: 'MultiPolygon', coordinates: squares.map((q) => poly(...q)) },
  });

  let features;
  const LOOKUP = {
    france: 'France', germany: 'Germany', somalia: 'Somalia',
    malaysia: 'Malaysia', norway: 'Norway', 'united states': 'United States',
  };
  const STATES = Object.values(LOOKUP);

  beforeEach(() => {
    features = [];
    global.d3 = { ...realD3, json: jest.fn().mockResolvedValue({ objects: { countries: {} } }) };
    global.topojson = { feature: jest.fn(() => ({ features })) };
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete global.d3;
    delete global.topojson;
  });

  async function makeQuiz(overrides = {}) {
    addScreenDiv();
    mountDiv('outline');
    const quiz = new CountryOutlineQuiz({
      id: 'outline',
      states: STATES,
      lookup: LOOKUP,
      cfg: { noun: 'country', nounPlural: 'countries' },
      rulesHTML: '',
      ...overrides,
    });
    await flush();
    return quiz;
  }

  /* ---------- construction ---------- */
  test('uses default box size, padding, and gap when none are given', async () => {
    const quiz = await makeQuiz();
    expect(quiz.S).toBe(400);
    expect(quiz.pad).toBe(24);
    expect(quiz.gapDeg).toBe(6);
  });

  test('honors boxSize / boxPadding / gapDeg overrides', async () => {
    const quiz = await makeQuiz({ boxSize: 300, boxPadding: 10, gapDeg: 3 });
    expect([quiz.S, quiz.pad, quiz.gapDeg]).toEqual([300, 10, 3]);
  });

  /* ---------- loadMap ---------- */
  describe('loadMap', () => {
    test('groups features by canonical name and records which countries are drawable', async () => {
      features = [country('France', [0, 40, 5]), country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz();

      expect(quiz.mapReady).toBe(true);
      expect([...quiz.mapNames].sort()).toEqual(['France', 'Germany']);
    });

    test('merges multiple features that resolve to the same country (e.g. Somaliland)', async () => {
      features = [country('Somalia', [41, 2, 5]), country('Somaliland', [44, 8, 3])];
      const quiz = await makeQuiz({ nameFixes: { Somaliland: 'Somalia' } });

      expect(quiz.groups.get('Somalia')).toHaveLength(2);
      expect(quiz.mapNames.size).toBe(1);
    });

    test('nameFixes take priority over the normalized lookup', async () => {
      features = [country('Fr. Guiana-ish', [0, 0, 5])];
      const quiz = await makeQuiz({ nameFixes: { 'Fr. Guiana-ish': 'France' } });
      expect(quiz.mapNames.has('France')).toBe(true);
    });

    test('resolves accented / decorated raw names through normalize()', async () => {
      features = [country('The Germany', [10, 48, 5])]; // "the " is stripped by normalize
      const quiz = await makeQuiz();
      expect(quiz.mapNames.has('Germany')).toBe(true);
    });

    test('ignores Antarctica, French Southern Lands, and unknown names', async () => {
      features = [
        country('Antarctica', [0, -80, 5]),
        country('Fr. S. Antarctic Lands', [70, -49, 2]),
        country('Atlantis', [0, 0, 5]),
        country('France', [0, 40, 5]),
      ];
      const quiz = await makeQuiz();
      expect([...quiz.mapNames]).toEqual(['France']);
    });

    test('uses topoUrl option when provided, otherwise the world-atlas CDN default', async () => {
      await makeQuiz({ topoUrl: 'https://example.test/world.json' });
      expect(global.d3.json).toHaveBeenCalledWith('https://example.test/world.json');

      document.body.innerHTML = '';
      global.d3.json.mockClear();
      await makeQuiz();
      expect(global.d3.json.mock.calls[0][0]).toMatch(/world-atlas.*countries-50m\.json/);
    });

    test('shows an error message and stays not-ready when the map fails to load', async () => {
      global.d3.json.mockRejectedValue(new Error('offline'));
      const quiz = await makeQuiz();

      expect(quiz.mapReady).toBe(false);
      expect(quiz.el('feedback').textContent).toMatch(/could not be loaded/);
      expect(quiz.el('feedback').className).toMatch(/bad/);
    });

    test('renders the current target if the round started before the map finished loading', async () => {
      features = [country('France', [0, 40, 5])];
      let resolveJson;
      global.d3.json.mockReturnValue(new Promise((r) => { resolveJson = r; }));
      const quiz = await makeQuiz();

      quiz.start(); // map not ready yet -> nothing drawn
      expect(quiz.el('map').querySelectorAll('path')).toHaveLength(0);

      // Pin the queue so the target is deterministic once the map arrives.
      quiz.queue = ['France']; quiz.idx = 0;
      resolveJson({ objects: { countries: {} } });
      await flush();

      expect(quiz.el('map').querySelectorAll('path')).toHaveLength(1);
    });
  });

  /* ---------- shapeFor: which pieces survive ---------- */
  describe('shapeFor', () => {
    const keptCount = (quiz, name) => quiz.shapeFor(name).features.length;

    test('keeps the largest landmass even for a single-polygon country', async () => {
      features = [country('France', [0, 40, 5])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'France')).toBe(1);
    });

    test('keeps nearby islands (within the gap distance of the mainland)', async () => {
      // 10deg mainland, a 1deg island ~2deg away from its edge
      features = [country('France', [0, 40, 10], [12, 45, 1])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'France')).toBe(2);
    });

    test('drops far-flung territories beyond the gap distance', async () => {
      features = [country('France', [0, 40, 10], [60, 45, 1])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'France')).toBe(1);
    });

    test('chains islands: a piece near another kept piece is kept even if far from the mainland', async () => {
      // mainland -> island A (3deg gap) -> island B (3deg beyond A, ~9deg from mainland)
      features = [country('France', [0, 40, 10], [13, 40, 1], [17, 40, 1])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'France')).toBe(3);
    });

    test('drops specks smaller than 0.02% of total area', async () => {
      // 20deg landmass vs a 0.1deg speck right next to it
      features = [country('France', [0, 40, 20], [21, 40, 0.1])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'France')).toBe(1);
    });

    test('a smaller gapDeg makes the link distance stricter', async () => {
      features = [country('France', [0, 40, 10], [12, 45, 1])]; // ~2deg gap
      const loose = await makeQuiz({ gapDeg: 6 });
      document.body.innerHTML = '';
      const strict = await makeQuiz({ gapDeg: 1 });
      expect(keptCount(loose, 'France')).toBe(2);
      expect(keptCount(strict, 'France')).toBe(1);
    });

    test('Malaysia gets a wider link distance so Borneo stays attached', async () => {
      // ~9deg gap: dropped for a normal country, kept for Malaysia (override = 12deg)
      const squares = [[100, 2, 5], [114, 2, 5]];
      features = [country('Malaysia', ...squares), country('France', ...squares)];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'Malaysia')).toBe(2);
      expect(keptCount(quiz, 'France')).toBe(1);
    });

    test('United States keeps only the contiguous 48 (drops Alaska-like and Hawaii-like pieces)', async () => {
      // The Alaska-like piece sits within the gap distance, so without the
      // MAINLAND filter it would chain on; the filter must exclude it by centroid.
      features = [
        country('United States',
          [-120, 30, 20],   // contiguous
          [-118, 52, 8],    // Alaska-like (north of 50N, but close enough to chain)
          [-125, 18, 2]),   // Hawaii-like (south of 24N)
        country('France', [-120, 30, 20], [-118, 52, 8]),  // control: same shapes, no filter
      ];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'United States')).toBe(1);
      expect(keptCount(quiz, 'France')).toBe(2);
    });

    test('Norway drops Svalbard-latitude pieces that would otherwise chain on', async () => {
      const squares = [[5, 60, 10], [12, 70.5, 1], [15, 73, 1]]; // mainland, island, Svalbard-like
      features = [country('Norway', ...squares), country('France', ...squares)];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'Norway')).toBe(2);   // Svalbard-like piece removed
      expect(keptCount(quiz, 'France')).toBe(3);   // control: nothing filtered
    });

    test('MAINLAND filter falls back to all pieces if it would remove everything', async () => {
      // Only a polygon that fails the US contiguous-48 test (Alaska-like).
      features = [country('United States', [-150, 62, 8])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'United States')).toBe(1);
    });

    test('fits the outline inside the padded square', async () => {
      features = [country('France', [0, 40, 10]), country('Germany', [10, 48, 2])];
      const quiz = await makeQuiz({ boxSize: 400, boxPadding: 24 });

      ['France', 'Germany'].forEach((name) => {
        const { features: fs, path } = quiz.shapeFor(name);
        const [[x0, y0], [x1, y1]] = path.bounds({ type: 'FeatureCollection', features: fs });
        expect(x0).toBeGreaterThanOrEqual(24 - 0.5);
        expect(y0).toBeGreaterThanOrEqual(24 - 0.5);
        expect(x1).toBeLessThanOrEqual(376 + 0.5);
        expect(y1).toBeLessThanOrEqual(376 + 0.5);
        // The limiting dimension should actually fill the box (size-independent scaling).
        expect(Math.max(x1 - x0, y1 - y0)).toBeCloseTo(352, 0);
      });
    });

    test('a tiny country is scaled up to the same size as a huge one', async () => {
      features = [country('France', [0, 40, 20]), country('Germany', [10, 48, 0.5])];
      const quiz = await makeQuiz();
      const extent = (name) => {
        const { features: fs, path } = quiz.shapeFor(name);
        const [[x0, y0], [x1, y1]] = path.bounds({ type: 'FeatureCollection', features: fs });
        return Math.max(x1 - x0, y1 - y0);
      };
      expect(extent('Germany')).toBeCloseTo(extent('France'), 0);
    });

    test('caches the computed shape per country', async () => {
      features = [country('France', [0, 40, 5])];
      const quiz = await makeQuiz();
      expect(quiz.shapeFor('France')).toBe(quiz.shapeFor('France'));
    });

    test('handles MultiPolygon and Polygon geometries alike', async () => {
      features = [country('France', [0, 40, 5]), country('Germany', [0, 40, 5], [8, 40, 1])];
      const quiz = await makeQuiz();
      expect(keptCount(quiz, 'France')).toBe(1);
      expect(keptCount(quiz, 'Germany')).toBe(2);
    });
  });

  /* ---------- renderTarget / drawRing / reset ---------- */
  describe('rendering', () => {
    test('renderTarget draws only the target country, tagged with its name', async () => {
      features = [country('France', [0, 40, 10], [12, 45, 1]), country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz();
      quiz.queue = ['France']; quiz.idx = 0;
      quiz.renderTarget();

      const paths = quiz.el('map').querySelectorAll('path');
      expect(paths).toHaveLength(2); // mainland + island
      paths.forEach((p) => {
        expect(p.getAttribute('data-name')).toBe('France');
        expect(p.getAttribute('class')).toBe('state target');
        expect(p.getAttribute('d')).toBeTruthy();
      });
    });

    test('moving to the next target replaces the previous outline', async () => {
      features = [country('France', [0, 40, 10], [12, 45, 1]), country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz();
      quiz.queue = ['France', 'Germany']; quiz.idx = 0;
      quiz.renderTarget();
      quiz.idx = 1;
      quiz.renderTarget();

      const paths = quiz.el('map').querySelectorAll('path');
      expect(paths).toHaveLength(1);
      expect(paths[0].getAttribute('data-name')).toBe('Germany');
    });

    test('renderTarget is a no-op before the map is ready or with an empty queue', async () => {
      features = [country('France', [0, 40, 5])];
      const quiz = await makeQuiz();

      quiz.queue = [];
      quiz.renderTarget();
      expect(quiz.el('map').querySelectorAll('path')).toHaveLength(0);

      quiz.queue = ['France']; quiz.mapReady = false;
      quiz.renderTarget();
      expect(quiz.el('map').querySelectorAll('path')).toHaveLength(0);
    });

    test('drawRing is disabled — no target ring is ever added', async () => {
      features = [country('France', [0, 40, 5])];
      const quiz = await makeQuiz({ cfg: { ringSmall: 1000 }, sampleSize: 1 });
      quiz.start();
      expect(quiz.el('map').querySelectorAll('.target-ring')).toHaveLength(0);
    });

    test('the map element is constrained so the square does not stretch', async () => {
      const quiz = await makeQuiz();
      expect(quiz.el('map').style.maxWidth).toBe('460px');
    });
  });

  /* ---------- round flow (inherited scoring) ---------- */
  describe('round flow', () => {
    test('start() only queues countries that are actually drawable on the map', async () => {
      features = [country('France', [0, 40, 5]), country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz({ sampleSize: 10 });
      quiz.start();

      expect(quiz.queue.slice().sort()).toEqual(['France', 'Germany']);
      expect(quiz.N).toBe(2);
    });

    test('start() draws the first target outline', async () => {
      features = [country('France', [0, 40, 5]), country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz({ sampleSize: 2 });
      quiz.start();

      const drawn = quiz.el('map').querySelector('path');
      expect(drawn.getAttribute('data-name')).toBe(quiz.queue[0]);
    });

    test('a correct typed answer scores and a variant spelling is accepted', async () => {
      features = [country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz({ sampleSize: 1 });
      quiz.start();
      quiz.el('guess').value = '  GERMANY ';
      quiz.submit();

      expect(quiz.score).toBe(1);
      expect(quiz.el('feedback').textContent).toMatch(/Germany.*correct/);
    });

    test('a wrong answer does not score and reveals the real country', async () => {
      features = [country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz({ sampleSize: 1 });
      quiz.start();
      quiz.el('guess').value = 'France';
      quiz.submit();

      expect(quiz.score).toBe(0);
      expect(quiz.el('feedback').textContent).toMatch(/answer is Germany/);
    });

    test('finishing the round shows the final score and a per-country result grid', async () => {
      features = [country('France', [0, 40, 5]), country('Germany', [10, 48, 5])];
      const quiz = await makeQuiz({ sampleSize: 2 });
      quiz.start();

      quiz.el('guess').value = quiz.queue[0]; quiz.submit(); quiz.next();
      quiz.el('guess').value = 'wrong'; quiz.submit(); quiz.next();

      expect(quiz.el('finalScoreLine').textContent).toMatch(/1 of 2 countries \(50%\)/);
      const hits = quiz.el('finalGrid').querySelectorAll('.item.hit');
      const misses = quiz.el('finalGrid').querySelectorAll('.item.miss');
      expect([hits.length, misses.length]).toEqual([1, 1]);
    });

    test('reset() clears the outline and returns to the intro screen', async () => {
      features = [country('France', [0, 40, 5])];
      const quiz = await makeQuiz({ sampleSize: 1 });
      quiz.start();
      expect(quiz.el('map').querySelectorAll('path').length).toBeGreaterThan(0);

      quiz.reset();
      expect(quiz.el('map').querySelectorAll('path')).toHaveLength(0);
      expect(quiz.score).toBe(0);
      expect(quiz.el('intro').style.display).toBe('block');
    });
  });
});

/* ============================================================
   Share button (results screen)
   ============================================================ */
const SHARE_URL = 'https://walinga-ware.github.io/Trivia-Arcade/';
const FIRE = '\u{1F525}';
const HUNDRED = '\u{1F4AF}\u{1F389}';
const CHECK = '\u2705';
const CROSS = '\u274C';

describe('sharePercent', () => {
  test('rounds to a whole number', () => {
    expect(sharePercent(1, 3)).toBe(33);
    expect(sharePercent(2, 3)).toBe(67);
  });

  test('0 for a zero score or an empty/invalid total', () => {
    expect(sharePercent(0, 10)).toBe(0);
    expect(sharePercent(5, 0)).toBe(0);
    expect(sharePercent(5, null)).toBe(0);
    expect(sharePercent(-1, 10)).toBe(0);
  });

  test('100 only for a flawless score (including score > total)', () => {
    expect(sharePercent(10, 10)).toBe(100);
    expect(sharePercent(11, 10)).toBe(100);
  });

  test('is capped at 99 for anything short of perfect', () => {
    expect(sharePercent(199, 200)).toBe(99); // 99.5% would round to 100
    expect(sharePercent(999, 1000)).toBe(99);
  });
});

describe('shareEmoji', () => {
  test('standard quizzes: ❌ below 50, ✅ 50-79, 🔥 80-99, 💯🎉 at 100', () => {
    expect(shareEmoji(0)).toBe(CROSS);
    expect(shareEmoji(49)).toBe(CROSS);
    expect(shareEmoji(50)).toBe(CHECK);
    expect(shareEmoji(79)).toBe(CHECK);
    expect(shareEmoji(80)).toBe(FIRE);
    expect(shareEmoji(99)).toBe(FIRE);
    expect(shareEmoji(100)).toBe(HUNDRED);
  });

  test('minefield quizzes: nothing below 50, 🔥 50-99, 💯🎉 at 100 (never ❌ / ✅)', () => {
    expect(shareEmoji(0, 'minefield')).toBe('');
    expect(shareEmoji(49, 'minefield')).toBe('');
    expect(shareEmoji(50, 'minefield')).toBe(FIRE);
    expect(shareEmoji(99, 'minefield')).toBe(FIRE);
    expect(shareEmoji(100, 'minefield')).toBe(HUNDRED);
  });
});

describe('buildShareText', () => {
  test('standard result: title, emoji + score/total (pct), then the arcade link', () => {
    expect(buildShareText('US States', { score: 40, total: 50 }))
      .toBe(`US States\n${FIRE} 40/50 (80%)\n\n${SHARE_URL}`);
  });

  test('a poor result gets the ❌ and a 0% is still well-formed', () => {
    expect(buildShareText('US States', { score: 0, total: 50 }))
      .toBe(`US States\n${CROSS} 0/50 (0%)\n\n${SHARE_URL}`);
  });

  test('a perfect result gets 💯🎉 and 100%', () => {
    expect(buildShareText('US States', { score: 50, total: 50 }))
      .toBe(`US States\n${HUNDRED} 50/50 (100%)\n\n${SHARE_URL}`);
  });

  test('near-perfect results never display as 100%', () => {
    const text = buildShareText('Big Quiz', { score: 199, total: 200 });
    expect(text).toContain('199/200 (99%)');
    expect(text).not.toContain(HUNDRED);
  });

  test('star emojis are stripped from the title', () => {
    const text = buildShareText('\u2B50 Capitals \u{1F31F}', { score: 5, total: 10 });
    expect(text.split('\n')[0]).toBe('Capitals');
  });

  test('bonus answers are mentioned only when there are some', () => {
    expect(buildShareText('Planets', { score: 8, total: 8, bonus: 1 }))
      .toBe(`Planets\n${HUNDRED} 8/8 (100%) + 1 bonus\n\n${SHARE_URL}`);
    expect(buildShareText('Planets', { score: 8, total: 8, bonus: 0 })).not.toMatch(/bonus/);
    expect(buildShareText('Planets', { score: 8, total: 8 })).not.toMatch(/bonus/);
  });

  test('minefield: no emoji at all for a weak run', () => {
    expect(buildShareText('Minefield', { score: 10, total: 50 }, { minefield: true }))
      .toBe(`Minefield\n10/50 (20%)\n\n${SHARE_URL}`);
  });

  test('minefield: 🔥 once half the board is cleared, 💯🎉 for a perfect run', () => {
    expect(buildShareText('Minefield', { score: 25, total: 50 }, { minefield: true }))
      .toContain(`${FIRE} 25/50 (50%)`);
    expect(buildShareText('Minefield', { score: 50, total: 50 }, { minefield: true }))
      .toContain(`${HUNDRED} 50/50 (100%)`);
  });

  test('open-ended results (total: null) use scoreText, with the ratio only picking the emoji', () => {
    expect(buildShareText('Real Team', { score: 20, total: null, ratio: 0.8, scoreText: '20 real teams spotted' }, { minefield: true }))
      .toBe(`Real Team\n${FIRE} 20 real teams spotted\n\n${SHARE_URL}`);
    expect(buildShareText('Real Team', { score: 25, total: null, ratio: 1, scoreText: '25 real teams spotted' }, { minefield: true }))
      .toContain(HUNDRED);
  });

  test('open-ended results fall back to the raw score when there is no scoreText', () => {
    expect(buildShareText('Open', { score: 7, total: null, ratio: 0.1 }))
      .toBe(`Open\n${CROSS} 7\n\n${SHARE_URL}`);
  });

  describe('Daily Blitz', () => {
    test('replaces the emoji line with "Completed N in 5min" and labels the quiz', () => {
      expect(buildShareText('US States', { score: 10, total: 50 }, { daily: true }))
        .toBe(`(\u26A1 Daily Blitz) US States\nCompleted 10 in 5min\n\n${SHARE_URL}`);
    });

    test('adds a 🔥 from 60% of the quiz and not below', () => {
      expect(buildShareText('Q', { score: 30, total: 50 }, { daily: true })).toContain(`Completed 30 in 5min ${FIRE}`);
      expect(buildShareText('Q', { score: 29, total: 50 }, { daily: true })).not.toContain(FIRE);
    });

    test('a perfect score gets 💯🎉 in place of the 🔥', () => {
      expect(buildShareText('Q', { score: 50, total: 50 }, { daily: true }))
        .toBe(`(\u26A1 Daily Blitz) Q\nCompleted 50 in 5min ${HUNDRED}\n\n${SHARE_URL}`);
    });

    test('just short of perfect keeps the 🔥, even when it would round to 100%', () => {
      const text = buildShareText('Q', { score: 199, total: 200 }, { daily: true });
      expect(text).toContain(`Completed 199 in 5min ${FIRE}`);
      expect(text).not.toContain(HUNDRED);
    });

    test('perfect points-based and open-ended results get 💯🎉 too', () => {
      expect(buildShareText('Q', { score: 60, total: 60, dailyText: 'Scored 60 points' }, { daily: true }))
        .toContain(`Scored 60 points in 5min ${HUNDRED}`);
      expect(buildShareText('Q', { score: 26, total: null, ratio: 1, dailyText: 'Named 26' }, { daily: true }))
        .toContain(`Named 26 in 5min ${HUNDRED}`);
    });

    test('never shows the score/percent', () => {
      const text = buildShareText('Q', { score: 50, total: 50 }, { daily: true });
      expect(text).not.toMatch(/\d+\/\d+|\d+%/);
    });

    test('strips stars from the title here too', () => {
      expect(buildShareText('\u2B50 Q', { score: 1, total: 10 }, { daily: true }))
        .toMatch(/^\(\u26A1 Daily Blitz\) Q\n/);
    });
  });
});

/* ---------- the button itself, wired up by each engine ---------- */
describe('share button', () => {
  const flushPromises = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };

  let writeText;
  function stubClipboard({ secure = true, fails = false } = {}) {
    writeText = jest.fn(() => (fails ? Promise.reject(new Error('denied')) : Promise.resolve()));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    Object.defineProperty(window, 'isSecureContext', { value: secure, configurable: true });
  }

  beforeEach(() => {
    jest.useFakeTimers();
    stubClipboard();
    document.execCommand = jest.fn(() => true);
  });

  afterEach(() => {
    delete navigator.clipboard;
    delete window.isSecureContext;
    delete document.execCommand;
  });

  function makeGame(overrides = {}) {
    mountDiv('recall');
    return new FreeRecallGame({
      id: 'recall',
      title: 'Name the countries',
      items: ['France', 'Germany', 'Italy', 'Spain', 'Peru'],
      lookup: { france: 'France', germany: 'Germany', italy: 'Italy', spain: 'Spain', peru: 'Peru' },
      duration: 120,
      rulesHTML: '',
      finalTitle: 'All countries',
      ...overrides,
    });
  }

  function guess(game, ...names) {
    game.start();
    names.forEach((n) => { game.el('guess').value = n; game.submit(); });
  }

  async function clickShare(quiz) {
    quiz.el('shareBtn').click();
    await flushPromises();
  }

  /* ---------- markup ---------- */
  test('every results screen has a share button next to "Play again"', () => {
    const game = makeGame();
    const actions = game.el('results').querySelector('.results-actions');
    expect(actions.contains(game.el('resetBtn'))).toBe(true);
    expect(actions.contains(game.el('shareBtn'))).toBe(true);
    expect(game.el('shareBtn').getAttribute('aria-label')).toBe('Share result');
    expect(game.el('shareBtn').querySelector('svg')).not.toBeNull();
  });

  /* ---------- what gets copied ---------- */
  test('copies the quiz name, score and link to the clipboard', async () => {
    const game = makeGame();
    const screen = document.getElementById('screen-recall');
    screen.insertAdjacentHTML('afterbegin', '<h2 class="quiz-screen-title">Countries of Europe</h2>');
    guess(game, 'france', 'germany', 'italy', 'spain');   // 4/5 = 80%
    game.end();
    await clickShare(game);

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(`Countries of Europe\n${FIRE} 4/5 (80%)\n\n${SHARE_URL}`);
  });

  test('shares the live result at click time, not a snapshot from when the page loaded', async () => {
    const game = makeGame();
    guess(game, 'france');                 // 1/5 = 20%
    game.end();
    await clickShare(game);
    expect(writeText.mock.calls[0][0]).toContain(`${CROSS} 1/5 (20%)`);

    game.reset();
    guess(game, 'france', 'germany', 'italy', 'spain', 'peru');   // perfect
    await clickShare(game);
    expect(writeText.mock.calls[1][0]).toContain(`${HUNDRED} 5/5 (100%)`);
  });

  test('includes bonus answers when the player guessed some', async () => {
    const game = makeGame({ bonusItems: ['Pluto'], bonusLookup: { pluto: 'Pluto' } });
    guess(game, 'france', 'germany', 'italy', 'spain', 'pluto');   // 4/5 + bonus (round still running)
    game.end();
    await clickShare(game);
    expect(writeText.mock.calls[0][0]).toContain('4/5 (80%) + 1 bonus');
  });

  test('Daily Blitz launches share as a Daily Blitz result', async () => {
    const game = makeGame();
    game.__daily = true;
    guess(game, 'france', 'germany', 'italy');   // 3/5 = 60%
    game.end();
    await clickShare(game);

    expect(writeText).toHaveBeenCalledWith(
      `(\u26A1 Daily Blitz) Walinga Trivia Arcade\nCompleted 3 in 5min ${FIRE}\n\n${SHARE_URL}`
    );
  });

  /* ---------- how the quiz name is found ---------- */
  describe('quiz name', () => {
    test('prefers the title stamped on the quiz screen, with stars stripped', async () => {
      const game = makeGame();
      document.getElementById('screen-recall')
        .insertAdjacentHTML('afterbegin', '<h2 class="quiz-screen-title">\u2B50 Screen Title</h2>');
      document.body.insertAdjacentHTML('beforeend', `
        <div id="screen-home"><div class="card"><h3>Card Title</h3>
          <button class="btn-primary" onclick="showScreen('recall')">Play</button></div></div>`);
      await clickShare(game);
      expect(writeText.mock.calls[0][0].split('\n')[0]).toBe('Screen Title');
    });

    test('falls back to the home-page card that launches this quiz', async () => {
      const game = makeGame();
      document.body.insertAdjacentHTML('beforeend', `
        <div id="screen-home">
          <div class="card"><h3>Other Quiz</h3><button class="btn-primary" onclick="showScreen('other')">Play</button></div>
          <div class="card"><h3>Countries Card</h3><button class="btn-primary" onclick="showScreen('recall')">Play</button></div>
        </div>`);
      await clickShare(game);
      expect(writeText.mock.calls[0][0].split('\n')[0]).toBe('Countries Card');
    });

    test('falls back to the site name when nothing else identifies the quiz', async () => {
      const game = makeGame();
      await clickShare(game);
      expect(writeText.mock.calls[0][0].split('\n')[0]).toBe('Walinga Trivia Arcade');
    });
  });

  /* ---------- button feedback ---------- */
  describe('feedback', () => {
    test('shows a check mark, "Copied!" and the copied state after a successful copy', async () => {
      const game = makeGame();
      const btn = game.el('shareBtn');
      const idleIcon = btn.innerHTML;
      await clickShare(game);

      expect(btn.classList.contains('is-copied')).toBe(true);
      expect(btn.classList.contains('is-failed')).toBe(false);
      expect(btn.title).toBe('Copied!');
      expect(btn.getAttribute('aria-label')).toBe('Result copied to clipboard');
      expect(btn.innerHTML).not.toBe(idleIcon);
      expect(btn.querySelector('path').getAttribute('d')).toMatch(/^M5 12\.5/);
    });

    test('shows a cross and a failure message when copying is impossible', async () => {
      stubClipboard({ fails: true });
      document.execCommand = jest.fn(() => false);
      const game = makeGame();
      const btn = game.el('shareBtn');
      await clickShare(game);

      expect(btn.classList.contains('is-failed')).toBe(true);
      expect(btn.classList.contains('is-copied')).toBe(false);
      expect(btn.title).toBe("Couldn't copy");
      expect(btn.getAttribute('aria-label')).toBe("Couldn't copy result");
      expect(btn.querySelector('path').getAttribute('d')).toMatch(/^M6 6/);
    });

    test('reverts to the idle share icon after about 2 seconds', async () => {
      const game = makeGame();
      const btn = game.el('shareBtn');
      const idleIcon = btn.innerHTML;
      await clickShare(game);

      jest.advanceTimersByTime(1799);
      expect(btn.classList.contains('is-copied')).toBe(true);
      jest.advanceTimersByTime(1);

      expect(btn.classList.contains('is-copied')).toBe(false);
      expect(btn.classList.contains('is-failed')).toBe(false);
      expect(btn.innerHTML).toBe(idleIcon);
      expect(btn.title).toBe('Share (copies your result)');
      expect(btn.getAttribute('aria-label')).toBe('Share result');
    });

    test('clicking again restarts the revert timer rather than reverting early', async () => {
      const game = makeGame();
      const btn = game.el('shareBtn');
      await clickShare(game);
      jest.advanceTimersByTime(1500);
      await clickShare(game);
      jest.advanceTimersByTime(1500);          // 3s since first click, 1.5s since second

      expect(btn.classList.contains('is-copied')).toBe(true);
      jest.advanceTimersByTime(300);
      expect(btn.classList.contains('is-copied')).toBe(false);
    });

    test('a failure followed by a success flips the state cleanly', async () => {
      stubClipboard({ fails: true });
      document.execCommand = jest.fn(() => false);
      const game = makeGame();
      const btn = game.el('shareBtn');
      await clickShare(game);
      expect(btn.classList.contains('is-failed')).toBe(true);

      stubClipboard();
      await clickShare(game);
      expect(btn.classList.contains('is-copied')).toBe(true);
      expect(btn.classList.contains('is-failed')).toBe(false);
    });
  });

  /* ---------- clipboard fallbacks ---------- */
  describe('clipboard fallback', () => {
    test('uses the legacy execCommand route outside a secure context', async () => {
      stubClipboard({ secure: false });
      let selectedText;
      document.execCommand = jest.fn(() => {
        selectedText = document.querySelector('textarea').value;
        return true;
      });
      const game = makeGame();
      guess(game, 'france', 'germany', 'italy', 'spain', 'peru');
      await clickShare(game);

      expect(writeText).not.toHaveBeenCalled();
      expect(document.execCommand).toHaveBeenCalledWith('copy');
      expect(selectedText).toContain('5/5 (100%)');
      expect(game.el('shareBtn').classList.contains('is-copied')).toBe(true);
    });

    test('falls back to execCommand when the Clipboard API rejects (permission denied)', async () => {
      stubClipboard({ fails: true });
      const game = makeGame();
      await clickShare(game);

      expect(writeText).toHaveBeenCalledTimes(1);
      expect(document.execCommand).toHaveBeenCalledWith('copy');
      expect(game.el('shareBtn').classList.contains('is-copied')).toBe(true);
    });

    test('removes its temporary textarea whether or not the copy worked', async () => {
      stubClipboard({ secure: false });
      const game = makeGame();
      await clickShare(game);
      expect(document.querySelectorAll('textarea')).toHaveLength(0);

      document.execCommand = jest.fn(() => false);
      await clickShare(game);
      expect(document.querySelectorAll('textarea')).toHaveLength(0);
    });

    test('reports failure (does not throw) if execCommand itself throws', async () => {
      stubClipboard({ secure: false });
      document.execCommand = jest.fn(() => { throw new Error('unsupported'); });
      const game = makeGame();
      await clickShare(game);
      expect(game.el('shareBtn').classList.contains('is-failed')).toBe(true);
    });
  });

  /* ---------- per-engine getShareResult() contracts ---------- */
  describe('across engines', () => {
    test('MinefieldQuiz shares without ❌/✅ and gives 🔥 for half the board', async () => {
      mountDiv('mine');
      const quiz = new MinefieldQuiz({
        id: 'mine',
        items: [['California', 39e6], ['Texas', 29e6], ['Florida', 21e6], ['New York', 20e6]],
        lookup: { california: 'California', texas: 'Texas', florida: 'Florida', 'new york': 'New York' },
        rulesHTML: '',
      });
      quiz.start();
      ['california', 'texas', 'oregon'].forEach((g) => { quiz.el('guess').value = g; quiz.submit(); }); // 2/4 then a mine
      await clickShare(quiz);

      const text = writeText.mock.calls[0][0];
      expect(text).toContain(`${FIRE} 2/4 (50%)`);
      expect(text).not.toContain(CROSS);
      expect(text).not.toContain(CHECK);
    });

    test('MinefieldQuiz shows no emoji at all for a weak run', async () => {
      mountDiv('mine');
      const quiz = new MinefieldQuiz({
        id: 'mine',
        items: [['California', 39e6], ['Texas', 29e6], ['Florida', 21e6], ['New York', 20e6]],
        lookup: { california: 'California', texas: 'Texas', florida: 'Florida', 'new york': 'New York' },
        rulesHTML: '',
      });
      quiz.start();
      quiz.el('guess').value = 'california'; quiz.submit();   // 1/4 = 25%
      quiz.giveUp();
      await clickShare(quiz);
      expect(writeText.mock.calls[0][0].split('\n')[1]).toBe('1/4 (25%)');
    });

    test('PromptQuiz shares the score against the questions asked in the round', async () => {
      mountDiv('prompt');
      const quiz = new PromptQuiz({
        id: 'prompt',
        pairs: [
          { prompt: 'California', answer: 'CA' }, { prompt: 'Texas', answer: 'TX' },
          { prompt: 'Ohio', answer: 'OH' }, { prompt: 'Utah', answer: 'UT' },
        ],
        sampleSize: 2, duration: 60, rulesHTML: '', promptLabel: 'state', finalRollLabel: 'All', mode: 'short', maxLength: 2,
      });
      quiz.start();
      quiz.el('guess').value = quiz.currentPair().answer;
      quiz.checkAnswer(true);
      jest.runOnlyPendingTimers();
      quiz.end();
      await clickShare(quiz);

      expect(writeText.mock.calls[0][0]).toContain(`${CHECK} 1/2 (50%)`);
    });

    test('Big4MapQuiz is treated as a minefield (no ❌ / ✅) and counts bonus regions', async () => {
      global.d3 = { json: jest.fn().mockRejectedValue(new Error('offline')) };
      jest.spyOn(console, 'error').mockImplementation(() => {});
      mountDiv('big4');
      const quiz = new Big4MapQuiz({
        id: 'big4',
        regions: { Ohio: ['Browns'], Texas: ['Cowboys'], Utah: ['Jazz'], Maine: [] },
        bonus: { 'Washington, DC': ['Capitals'] },
      });
      quiz.found = new Set(['Ohio', 'Texas']);       // 2/4 = 50%
      quiz.bonusFound = new Set(['Washington, DC']);
      await clickShare(quiz);

      expect(writeText.mock.calls[0][0]).toContain(`${FIRE} 2/4 (50%) + 1 bonus`);
      delete global.d3;
    });

    test('RealTeamQuiz (open-ended) shares a team count and level instead of a fraction', async () => {
      mountDiv('rt');
      const quiz = new RealTeamQuiz({
        id: 'rt',
        duration: 60,
        rulesHTML: '',
        questionsPerLevel: 5,
        maxLevel: 5,
        data: { leagues: { NBA: ['Boston Celtics'] }, absurdNicknames: [], plausibleNicknames: [] },
      });
      quiz.score = 20; quiz.level = 4;                       // 20 of a possible 25 -> 80%
      await clickShare(quiz);
      expect(writeText.mock.calls[0][0])
        .toContain(`${FIRE} 20 real teams spotted \u00B7 level 4/5`);

      quiz.score = 1; quiz.level = 1;
      await clickShare(quiz);
      expect(writeText.mock.calls[1][0]).toContain('1 real team spotted \u00B7 level 1/5');
      expect(writeText.mock.calls[1][0]).not.toMatch(/teams spotted/);
    });
  });
});
