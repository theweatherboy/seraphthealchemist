'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Families from './_snapshots/0be8f02/LivingTapestryCanvasV2';
import Directions from './_snapshots/d6bcfc8/LivingTapestryCanvasV2';
import Luminous from './_snapshots/ada8a2a/LivingTapestryCanvasV2';
import Loops from './_snapshots/9270c89/LivingTapestryCanvasV2';
import StableLoops from './_snapshots/ff48c9e/LivingTapestryCanvasV2';
import Crystal from './_snapshots/9818c21/SceneBackdrop';
import Current from '@/components/visual/SceneBackdrop';
import styles from './studio.module.css';

const versions = [
  { id: '0be8f02', name: 'Flowing families', date: 'Sep 9, 2026 · first pass', description: 'Subtle groups of colored strands with a soft glow around your cursor.' },
  { id: 'd6bcfc8', name: 'Crossing currents', date: 'Sep 9, 2026 · second pass', description: 'Multidirectional paths that cross the scene. Move slowly across their intersections.' },
  { id: 'ada8a2a', name: 'Luminous weave', date: 'Sep 9, 2026 · third pass', description: 'More strands and a brighter presence, with the earlier flowing movement.' },
  { id: '9270c89', name: 'Looping filaments', date: 'Sep 9, 2026 · fourth pass', description: 'Open loops and layered glow. Follow a filament as it curls back through the scene.' },
  { id: 'ff48c9e', name: 'Steady loops', date: 'Sep 10, 2026', description: 'The looping weave with a fix for flashes during mobile scrolling. Also try this version on your phone.' },
  { id: '9818c21', name: 'Crystal threads', date: 'Sep 20, 2026', description: 'The saved crystal thread treatment, including its original motion and color.' },
  { id: 'current', name: 'Current ribbons', date: 'Current working design', description: 'The ribbon effect and speed used on your homepage today.' },
];
const olderEffects = [Families, Directions, Luminous, Loops, StableLoops];
const favoriteKey = 'seraph-strand-favorite';

export default function StrandGallery() {
  const [selected, setSelected] = useState(6);
  const [background, setBackground] = useState('night');
  const [enabled, setEnabled] = useState(true);
  const [replay, setReplay] = useState(0);
  const [favorite, setFavorite] = useState('');
  const [notice, setNotice] = useState('');
  const version = versions[selected];
  const HistoricalEffect = olderEffects[selected];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(favoriteKey);
      // Hydrate browser-only preferences after the server-rendered initial view.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && versions.some(item => item.id === saved)) setFavorite(saved);
    } catch { /* The gallery works without browser storage. */ }
    const requested = new URLSearchParams(window.location.search).get('version');
    const index = versions.findIndex(item => item.id === requested);
    if (index !== -1) setSelected(index);
  }, []);

  function choose(index: number) {
    setSelected(index);
    const url = new URL(window.location.href);
    url.searchParams.set('version', versions[index].id);
    window.history.replaceState(null, '', url);
    setNotice('');
  }

  function saveFavorite() {
    setFavorite(version.id);
    try {
      localStorage.setItem(favoriteKey, version.id);
      setNotice(`Saved ${version.name} as your favorite in this browser.`);
    } catch {
      setNotice(`Selected ${version.name}. Browser storage is unavailable; note its name before leaving.`);
    }
  }

  return <div className={styles.studio}>
    <header className={styles.header}>
      <Link href="/">← Back to the sanctuary</Link>
      <p className={styles.eyebrow}>The design studio</p>
      <h1>Find your thread.</h1>
      <p>Explore seven saved treatments. Move your cursor through the preview and see which one feels like home.</p>
    </header>
    <div className={styles.workspace}>
      <nav className={styles.versions} aria-label="Strand versions">
        {versions.map((item, index) => <button key={item.id} type="button" aria-pressed={selected === index} onClick={() => choose(index)}>
          <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
          <span><strong>{item.name}{favorite === item.id ? ' ★' : ''}</strong><small>{item.date}</small></span>
        </button>)}
      </nav>
      <div className={styles.viewer}>
        <div className={styles.toolbar}>
          <label>Background <select value={background} onChange={event => setBackground(event.target.value)}>
            <option value="night">Midnight</option><option value="artwork">Homepage artwork</option><option value="paper">Warm parchment</option>
          </select></label>
          <button type="button" aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>{enabled ? 'Hide strands' : 'Show strands'}</button>
          <button type="button" onClick={() => { setEnabled(true); setReplay(replay + 1); }}>Restart</button>
        </div>
        <section className={styles.stage} data-background={background} aria-label={`${version.name} interactive preview`}>
          {enabled && <div key={`${version.id}-${replay}`} className={styles.effect}>
            {HistoricalEffect ? <HistoricalEffect /> : selected === 5
              ? <Crystal scene="portal" className={styles.backdrop} label="crystal threads" />
              : <Current scene="sanctuary" className={styles.backdrop} label="current ribbons" speed={.23} />}
          </div>}
          <span className={styles.stageHint}>{enabled ? 'Move your cursor through the light' : 'Strands hidden'}</span>
        </section>
        <div className={styles.details}>
          <div><p className={styles.eyebrow}>Version {selected + 1} of {versions.length} · {version.date}</p><h2>{version.name}</h2><p>{version.description}</p></div>
          <button className={styles.favorite} type="button" onClick={saveFavorite}>{favorite === version.id ? '★ Favorite selected' : '☆ Mark as favorite'}</button>
        </div>
        <div className={styles.bottom}>
          <button type="button" disabled={selected === 0} onClick={() => choose(selected - 1)}>← Previous</button>
          <span>{version.id}</span>
          <button type="button" disabled={selected === versions.length - 1} onClick={() => choose(selected + 1)}>Next →</button>
        </div>
        <p className={styles.notice} role="status">{notice || 'Choosing a favorite does not change the website. Tell me the version name when you’re ready to restore it.'}</p>
        <p className={styles.footnote}>Historical animation code on a shared preview background. Each version keeps its original cursor behavior; older designs may differ on touch screens. Your device’s reduced-motion preference is respected.</p>
      </div>
    </div>
  </div>;
}
