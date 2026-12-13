'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import styles from './birth-chart.module.css';
import SavedBirthDetails from './SavedBirthDetails';
import BirthDetailFields, { type BirthPlace } from '@/components/forms/BirthDetailFields';
import type { BirthDetails } from '@/lib/birth-profile';

type Planet = { lon: number; sign: string; degInSign: number; house: number | null; retrograde: boolean; dignity: string; speed_lon: number };
type ChartData = {
  houseSystem: string;
  ascendant: number;
  midheaven: number;
  cusps: number[];
  planets: Record<string, Planet>;
  aspects: { a: string; b: string; type: string; angle: number; delta: number; applying: boolean }[];
};
type Transit = { kind: string; date: string; exactAt: string; body: string; target: string; aspect: string; exactness?: number; significance?: string; phase?: string };
type PlaceChoice = BirthPlace;
type MonthlySky = { key: string; sampleDate: string; positions: { body: string; sign: string; house: number | null; retrograde: boolean }[] };
type Reading = { chart: ChartData; transits: Transit[]; place: string; from: string; to: string; months: number; monthlySky: MonthlySky[]; timezone: string | null; houseCusps: { house: number; position: string }[] };

const symbols: Record<string, string> = { Sun: '\u2609', Moon: '\u263e', Mercury: '\u263f', Venus: '\u2640', Mars: '\u2642', Jupiter: '\u2643', Saturn: '\u2644', Uranus: '\u2645', Neptune: '\u2646', Pluto: '\u2647', Chiron: '\u26b7', NorthNode: '\u260a', SouthNode: '\u260b' };
const meanings: Record<string, string> = { Sun: 'identity and vitality', Moon: 'emotional needs', Mercury: 'thought and expression', Venus: 'love and values', Mars: 'drive and courage', Jupiter: 'growth and faith', Saturn: 'structure and responsibility', Uranus: 'freedom and change', Neptune: 'imagination and ideals', Pluto: 'power and renewal', Chiron: 'healing and integration', NorthNode: 'growth direction', SouthNode: 'familiar strengths', Ascendant: 'identity and first impressions', Asc: 'identity and first impressions', Midheaven: 'calling and public life', MC: 'calling and public life', Descendant: 'partnership and reciprocity', IC: 'home and inner foundations' };
const transitThemes: Record<string, string> = { Sun: 'visibility and renewed focus', Moon: 'emotional awareness and care', Mercury: 'new ways to think, speak, and learn', Venus: 'values, connection, and receiving', Mars: 'courage, action, and healthy assertion', Jupiter: 'expansion, confidence, and new horizons', Saturn: 'commitment, boundaries, and lasting structure', Uranus: 'authentic change and greater freedom', Neptune: 'imagination, compassion, and discernment', Pluto: 'deep renewal and a more honest use of power', Chiron: 'tender places becoming sources of wisdom', NorthNode: 'movement toward unfamiliar growth', TrueNode: 'movement toward unfamiliar growth', SouthNode: 'releasing patterns that have run their course' };
const aspectThemes: Record<string, string> = { Conjunction: 'a concentrated beginning or turning point', Conj: 'a concentrated beginning or turning point', Sextile: 'an opening that grows through deliberate action', Square: 'friction that can reveal where change is needed', Trine: 'an available strength that can be developed', Opposition: 'a tension asking for balance and a wider perspective', Quincunx: 'an adjustment between needs that do not naturally align' };
const prompts: Record<string, string> = { Jupiter: 'Where could you make room for growth without overcommitting?', Saturn: 'What steady practice or boundary would help you meet this chapter?', Uranus: 'Where are you ready to choose a more authentic way?', Neptune: 'Which ideals nourish you, and where would clearer boundaries help?', Pluto: 'What are you ready to release so that deeper strength can emerge?', Chiron: 'How might care for a tender place become useful wisdom?', Mars: 'What deserves your energy, and how can you act with intention?', Venus: 'Which relationships and values feel mutual and life-giving?', Mercury: 'What conversation or new perspective could change the pattern?', Sun: 'Where are you being invited to show up more fully?', Moon: 'What feeling is asking to be acknowledged rather than rushed past?' };

function zodiac(longitude: number) {
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const position = ((longitude % 360) + 360) % 360;
  const degree = position % 30;
  const wholeDegrees = Math.floor(degree);
  const minutes = Math.floor((degree - wholeDegrees) * 60);
  return `${signs[Math.floor(position / 30)]} ${String(wholeDegrees).padStart(2, '0')}°${String(minutes).padStart(2, '0')}′`;
}
function label(value: string) { return value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase()); }
function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function formatTime(value: string, timezone: string | null) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', timeZone: timezone ?? 'UTC' });
}
function natalMeaning(name: string) { return meanings[name] ?? meanings[name.replaceAll(' ', '')] ?? `your ${name.toLowerCase()} themes`; }
function growthFor(transit: Transit, chart: ChartData) {
  const movingTheme = transitThemes[transit.body] ?? `change through ${transit.body.toLowerCase()} themes`;
  const aspectTheme = aspectThemes[transit.aspect] ?? 'a meaningful point of integration';
  const natal = chart.planets[transit.target];
  const natalContext = natal ? `your natal ${transit.target} in ${natal.sign}${natal.house ? ` in house ${natal.house}` : ''}, connected with ${natalMeaning(transit.target)}` : `your natal ${transit.target}, connected with ${natalMeaning(transit.target)}`;
  const prompt = prompts[transit.body] ?? 'What old response could you meet with more awareness this time?';
  return `This can bring ${movingTheme} into focus through ${aspectTheme}, touching ${natalContext}. ${prompt}`;
}

const chineseElements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
const chineseAnimals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const monthThemes = ['initiative and beginnings', 'patience and partnership', 'curiosity and communication', 'care and foundations', 'creative confidence', 'craft and useful service', 'reciprocity and harmony', 'depth and renewal', 'learning and wider horizons'];
function reduceNumber(value: number): number { while (value > 9) value = String(value).split('').reduce((sum, digit) => sum + Number(digit), 0); return value; }
function personalMonthNumber(date: string, monthKey: string) {
  const [year, month] = monthKey.split('-').map(Number);
  const [, birthMonth, birthDay] = date.split('-').map(Number);
  const digits = String(year).split('').reduce((sum, digit) => sum + Number(digit), 0);
  return reduceNumber(reduceNumber(birthMonth + birthDay + digits) + month);
}
function chineseBirthAnimal(date: string) { const year = Number(date.slice(0, 4)); return `${chineseElements[Math.floor(((year - 4) % 10 + 10) % 10 / 2)]} ${chineseAnimals[((year - 4) % 12 + 12) % 12]}`; }
function monthLabel(key: string) { return new Date(`${key}-15T12:00:00Z`).toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' }); }

export default function BirthChartExperience() {
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [forecastMonths, setForecastMonths] = useState<3 | 12>(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<PlaceChoice | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [includeLunarTransits, setIncludeLunarTransits] = useState(false);
  const [visibleTransitCount, setVisibleTransitCount] = useState(60);
  const resultsRef = useRef<HTMLElement>(null);
  const chartRequest = useRef<AbortController | null>(null);
  const [detailsVersion, setDetailsVersion] = useState(0);
  useEffect(() => () => { chartRequest.current?.abort(); }, []);
  const clearDetails = useCallback(() => {
    chartRequest.current?.abort(); chartRequest.current = null; setDetailsVersion(value => value + 1);
    setLoading(false);
    setBirthDate(''); setBirthTime(''); setSelectedPlace(null); setReading(null); setError('');
  }, []);
  function loadDetails(details: BirthDetails) {
    chartRequest.current?.abort(); chartRequest.current = null; setDetailsVersion(value => value + 1);
    setLoading(false);
    setBirthDate(details.date); setBirthTime(details.time); setSelectedPlace(details.place); setReading(null); setError('');
  }

  useEffect(() => {
    if (reading) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [reading]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPlace) { setError('Search for your birth city and select a matching place first.'); return; }
    chartRequest.current?.abort();
    const controller = new AbortController(); chartRequest.current = controller;
    setLoading(true); setError(''); setReading(null);
    setIncludeLunarTransits(false); setVisibleTransitCount(60);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/birth-chart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: form.get('date'), time: form.get('time'), place: selectedPlace, months: forecastMonths }), signal: AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]) });
      const payload = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) throw new Error(payload.error ?? 'We could not create your chart.');
      setReading(payload as Reading);
    } catch (caught) { if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : 'We could not create your chart. Please try again.'); }
    finally { if (chartRequest.current === controller) { chartRequest.current = null; setLoading(false); } }
  }

  const planets = Object.entries(reading?.chart.planets ?? {}).filter((item): item is [string, Planet] => typeof item[1]?.sign === 'string').sort((a, b) => a[1].lon - b[1].lon);
  const sun = reading?.chart.planets.Sun;
  const lunarTransitCount = reading?.transits.filter(transit => transit.body === 'Moon').length ?? 0;
  const displayedTransits = reading ? reading.transits.filter(transit => includeLunarTransits || transit.body !== 'Moon').slice(0, visibleTransitCount) : [];
  const matchingTransitCount = reading ? reading.transits.length - (includeLunarTransits ? 0 : lunarTransitCount) : 0;
  const growthGroups = reading ? (() => {
    const groups = new Map<string, { count: number; targets: Set<string> }>();
    for (const transit of reading.transits) {
      if (!['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron', 'NorthNode', 'TrueNode'].includes(transit.body)) continue;
      const current = groups.get(transit.body) ?? { count: 0, targets: new Set<string>() };
      current.count += 1; current.targets.add(transit.target); groups.set(transit.body, current);
    }
    return [...groups.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 4);
  })() : [];
  const chineseAnimal = birthDate ? chineseBirthAnimal(birthDate) : '';
  const monthlyOutlook = reading ? (reading.monthlySky ?? []).map(month => {
    const transits = reading.transits.filter(transit => transit.date.slice(0, 7) === month.key && transit.body !== 'Moon');
    const highlighted = [...transits].sort((a, b) => Number(['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(b.body)) - Number(['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(a.body))).slice(0, 2);
    const focus = month.positions.filter(position => ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(position.body) && position.house !== null).slice(0, 3);
    return { ...month, number: personalMonthNumber(birthDate, month.key), highlighted, focus, tension: highlighted.find(item => ['Square', 'Opposition', 'Quincunx'].includes(item.aspect)), growth: highlighted.find(item => ['Trine', 'Sextile', 'Conjunction'].includes(item.aspect)) };
  }) : [];

  return <div className={styles.page}>
    <section className={styles.hero}>
      <header className="folio-opening">
      <p className={`${styles.eyebrow} eyebrow`}>A map of your becoming</p>
      <h1>Your Birth Chart</h1>
      <p className={styles.intro}>Explore the sky at your first breath, then trace its conversations with the planets month by month.</p>
      </header>
      <p className={styles.forecastNote}>Your date, local birth time, and selected birthplace shape your natal chart and personal forecast. Birth details are sent securely to CosmyDay for the natal chart. Saving them to your account is a separate, optional choice below.</p>
      <form className={styles.form} onSubmit={submit}>
        <BirthDetailFields key={detailsVersion} date={birthDate} time={birthTime} place={selectedPlace} onDate={setBirthDate} onTime={setBirthTime} onPlace={place => { setSelectedPlace(place); setError(''); }} />
        <label className={styles.forecastChoice}>Forecast window<select value={forecastMonths} onChange={event => setForecastMonths(Number(event.target.value) as 3 | 12)}><option value={3}>Next 3 months</option><option value={12}>Next 12 months</option></select></label>
        <div className={styles.yearNotice}><span>{forecastMonths} months</span><span>Monthly themes and exact transit dates</span></div>
        <button className={styles.submit} type="submit" disabled={loading}>{loading ? 'Calculating your year…' : 'Reveal my chart'} <span aria-hidden="true">→</span></button>
      </form>
      <p className={styles.privacy}>Your birth details are stored by this site only if you explicitly choose to save them to your account.</p>
      <SavedBirthDetails details={birthDate && birthTime && selectedPlace ? { date: birthDate, time: birthTime, place: selectedPlace } : null} onLoad={loadDetails} onClear={clearDetails} />
      {error && <p className={styles.error} role="alert">{error}</p>}
    </section>

    {reading && <section ref={resultsRef} className={styles.results} aria-live="polite" tabIndex={-1}>
      <div className={styles.resultHeading}><p className={styles.eyebrow}>Your celestial blueprint</p><h2>Your {reading.months === 3 ? 'next three months' : 'year ahead'}</h2><p>{formatDate(reading.from)} – {formatDate(reading.to)} · {reading.place}{reading.timezone ? ` · ${reading.timezone}` : ''}</p></div>
      <div className={styles.angles}>
        <article><span>Your Sun sign</span><strong>{sun?.sign ?? 'Unavailable'}</strong><p>{sun ? `${Math.floor(sun.degInSign)}°${String(Math.floor((sun.degInSign % 1) * 60)).padStart(2, '0')}′ · ${sun.house ? `House ${sun.house}` : 'natal placement'}` : 'Natal Sun placement'}</p></article>
        <article><span>Rising sign</span><strong>{zodiac(reading.chart.ascendant)}</strong><p>The horizon at your birth</p></article>
        <article><span>Midheaven</span><strong>{zodiac(reading.chart.midheaven)}</strong><p>Your public path and calling</p></article>
      </div>
      <div className={styles.sectionTitle}><p className={styles.eyebrow}>The wandering lights</p><h2>Your planetary placements</h2></div>
      <div className={styles.planetGrid}>{planets.map(([name, planet]) => <article className={styles.planet} key={name}>
        <span className={styles.glyph} aria-hidden="true">{symbols[name] ?? '✧'}</span><div><h3>{name} in {planet.sign}</h3><p>{planet.sign} shapes your {meanings[name] ?? name.toLowerCase()}{planet.house ? ` through the themes of house ${planet.house}` : ''}.</p><small>{Math.floor(planet.degInSign)}° {String(Math.floor((planet.degInSign % 1) * 60)).padStart(2, '0')}′{planet.house ? ` · House ${planet.house}` : ''}{planet.retrograde ? ' · Retrograde' : ''}</small></div>
      </article>)}</div>
      <div className={styles.lowerGrid}>
        <section className={styles.infoCard}><p className={styles.eyebrow}>The twelve rooms</p><h2>House cusps</h2><div className={styles.houseGrid}>{reading.houseCusps.map(item => <div key={item.house}><span>{String(item.house).padStart(2, '0')}</span><strong>{item.position}</strong></div>)}</div><p className={styles.note}>Calculated with the {reading.chart.houseSystem} house system.</p></section>
        <section className={styles.infoCard}><p className={styles.eyebrow}>Celestial conversations</p><h2>Your natal aspects</h2><div className={styles.aspectList}>{reading.chart.aspects.slice(0, 18).map((aspect, index) => <div key={`${aspect.a}-${aspect.b}-${index}`}><strong>{label(aspect.a)} {label(aspect.type)} {label(aspect.b)}</strong><span>{Math.abs(aspect.delta).toFixed(1)}° orb · {aspect.applying ? 'applying' : 'separating'}</span></div>)}{!reading.chart.aspects.length && <p>No major aspects were returned for this chart.</p>}</div></section>
      </div>

      <section className={styles.monthlySection}>
        <div className={styles.sectionTitle}><p className={styles.eyebrow}>Western sky · numerology · Chinese zodiac</p><h2>Your month-by-month outlook</h2><p>Each month brings together the natal houses activated by the sky, exact contacts to your chart, and a personal-month number. Read these as possibilities to reflect on, not fixed predictions.</p></div>
        <article className={styles.outlookSummary}><span className={styles.eyebrow}>Your primal astrology lens</span><p>Your {sun?.sign ?? 'Sun'} Sun and {chineseAnimal || 'Chinese zodiac'} birth-year archetype offer two symbolic perspectives on how you meet change. The monthly number adds a numerology theme to consider alongside the transits and houses.</p></article>
        <div className={styles.monthGrid}>{monthlyOutlook.map(month => {
          const lead = month.highlighted[0];
          const leadPosition = lead ? month.positions.find(position => position.body === lead.body) : undefined;
          const natalTarget = lead ? reading.chart.planets[lead.target] : undefined;
          const activeText = month.focus.length ? month.focus.map(item => `${item.body} in ${item.sign}${item.house ? `, activating house ${item.house}` : ''}`).join(' · ') : 'Your natal chart’s house structure provides the backdrop for this month.';
          const watch = month.tension ? `${month.tension.aspect} between transiting ${month.tension.body} and natal ${month.tension.target} may call for patience, boundaries, or a second look.` : month.growth ? `${month.growth.aspect} from transiting ${month.growth.body} to natal ${month.growth.target} can point to an opening worth tending thoughtfully.` : 'Notice where assumptions or commitments need a little more care.';
          return <article className={styles.monthCard} key={month.key}>
            <p className={styles.monthNumber}>Personal month {month.number} · {monthThemes[month.number - 1]}</p><h3>{monthLabel(month.key)}</h3>
            <p className={styles.monthSky}>{activeText}</p>
            <p>{lead ? `A notable chart conversation: ${lead.body}${leadPosition ? ` in ${leadPosition.sign}` : ''} ${lead.aspect.toLowerCase()} your natal ${lead.target}${natalTarget?.house ? ` in house ${natalTarget.house}` : ''}, bringing ${transitThemes[lead.body] ?? 'a fresh area of focus'} into view.` : 'A quieter transit month can still be useful for noticing patterns and making room for what matters.'}</p>
            <p><strong>Primal lens:</strong> Use your {sun?.sign ?? 'Sun'} Sun and {chineseAnimal || 'Chinese zodiac'} birth-year archetype as complementary prompts: what wants expression, and what instinctive strengths can support it?</p>
            <div className={styles.reflection}><strong>Ask yourself</strong><p>{lead ? prompts[lead.body] ?? 'What response would feel intentional here?' : 'What would feel like meaningful progress by the end of this month?'}</p><strong>Look out for</strong><p>{watch}</p></div>
          </article>;
        })}</div>
      </section>

      <details className={styles.exactDetails}>
        <summary>Optional: view precise transit dates</summary>
        <section className={styles.forecastSection}>
        <div className={styles.sectionTitle}><p className={styles.eyebrow}>Personal transits · exact aspect dates</p><h2>Your precise transit calendar</h2><p>{reading.transits.length} exact transit-to-natal aspect{reading.transits.length === 1 ? '' : 's'} in this selected window. Dates are calculated against your natal placements.</p></div>
        {growthGroups.length > 0 && <div className={styles.growthGrid}>{growthGroups.map(([body, group]) => <article className={styles.growthCard} key={body}><span>{body}</span><h3>{transitThemes[body] ?? 'Growth and integration'}</h3><p>{group.count} exact contact{group.count === 1 ? '' : 's'} with your natal {Array.from(group.targets).slice(0, 3).join(', ')}{group.targets.size > 3 ? ' and other placements' : ''}. These dates can offer useful moments to notice how this area of life is changing.</p></article>)}</div>}
        {reading.transits.length > 0 ? <>
          <div className={styles.transitControls}>
            <p>Showing {Math.min(displayedTransits.length, matchingTransitCount)} of {matchingTransitCount.toLocaleString()} {includeLunarTransits ? 'planetary and lunar' : 'planetary'} contacts.</p>
            {lunarTransitCount > 0 && <button type="button" onClick={() => { setIncludeLunarTransits(value => !value); setVisibleTransitCount(60); }}>{includeLunarTransits ? 'Hide frequent Moon contacts' : `Include Moon contacts (${lunarTransitCount.toLocaleString()})`}</button>}
          </div>
          <div className={styles.events}>{displayedTransits.map((transit, index) => <article key={`${transit.exactAt}-${transit.body}-${transit.target}-${transit.aspect}-${index}`}><time><span>{formatDate(transit.date)}</span><small>{formatTime(transit.exactAt, reading.timezone)} {reading.timezone}</small></time><div><h3>{transit.body} {transit.aspect.toLowerCase()} natal {transit.target}</h3><p>{growthFor(transit, reading.chart)}</p><small>{transit.significance ? `Significance: ${transit.significance}` : 'Exact transit-to-natal aspect'}</small></div><span className={styles.transitMark}>✧</span></article>)}</div>
          {displayedTransits.length < matchingTransitCount && <button className={styles.moreTransits} type="button" onClick={() => setVisibleTransitCount(count => count + 60)}>Show more transit dates</button>}
        </> : <p className={styles.empty}>No exact transit-to-natal aspect dates were returned in this window.</p>}
        <p className={styles.disclaimer}>Astrological growth themes are symbolic prompts for reflection, not guaranteed outcomes or professional medical, mental-health, financial, or legal advice. CosmyDay calculates your natal chart. Planetary positions are calculated on this site with Astronomy Engine; exact-contact times are model estimates, shown in the birthplace timezone. The interpretations here are editorial guidance.</p>
        </section>
      </details>
      <p className={styles.credit}>Natal chart and birthplace search by <a href="https://cosmyday.com/api-docs" target="_blank" rel="noreferrer">CosmyDay</a>. Transit positions by <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine</a>.</p>
    </section>}
    <footer className={styles.footer}><span>✧</span><p>The heavens above, the wisdom within.</p></footer>
  </div>;
}
