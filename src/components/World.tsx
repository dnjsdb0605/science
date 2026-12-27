import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { PLACES, TERMS, UNITS, termName } from '../data/curriculum.ts';
import type { PlaceId, Term, Unit } from '../data/curriculum.ts';
import type { Progress } from '../utils/progress.ts';
import { Thing } from './things.tsx';
import { Stars } from './icons.tsx';
import { SCENERY } from './scenery.tsx';

/** 단원에 들어갔다가 돌아오면 보던 높이로 가요 */
let lastTop: number | null = null;

function Spot({ unit, lit, stars }: { unit: Unit; lit: boolean; stars: number }) {
  const body = (
    <>
      <Thing id={unit.id} />
      <span className="tag">
        <small>{unit.term} · {unit.no}단원</small>
        <b>{unit.title}</b>
        {unit.ready ? stars > 0 && <Stars n={stars} /> : <small className="soon">곧 나와요</small>}
      </span>
    </>
  );
  const cls = `spot ${lit ? 'lit' : ''} ${unit.ready ? 'open' : ''}`;
  return <li>{unit.ready ? <a className={cls} href={`#/${unit.id}`}>{body}</a> : <div className={cls}>{body}</div>}</li>;
}

interface Props {
  progress: Progress;
  onTerm: (t: Term) => void;
}

export function World({ progress, onTerm }: Props) {
  const ground = useRef<HTMLElement>(null);
  const [here, setHere] = useState<PlaceId | 'ground'>('ground');
  const { term, stars } = progress;

  // 처음에는 땅(가운데)에서 시작해요. 위로 가면 우주, 아래로 가면 땅속이에요.
  useLayoutEffect(() => {
    const el = ground.current!;
    const place = () => window.scrollTo(0, lastTop ?? el.offsetTop - 64);
    place();
    // 글꼴이 늦게 오면 높이가 달라지니, 아직 움직이지 않았을 때만 다시 맞춰요
    let moved = false;
    const stop = () => { moved = true; };
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) addEventListener(e, stop, { once: true, passive: true });
    document.fonts?.ready.then(() => { if (!moved && lastTop === null && el.isConnected) place(); });
    const onScroll = () => { if (el.isConnected) lastTop = scrollY; };
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) removeEventListener(e, stop);
    };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => { for (const x of list) if (x.isIntersecting) setHere(x.target.id.slice(6) as PlaceId); },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('.place').forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`place-${id}`)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  };

  const mine = UNITS.filter((u) => u.term === term);
  const section = (p: (typeof PLACES)[number]) => (
    <section key={p.id} id={`place-${p.id}`} className={`place ${p.id}`} aria-labelledby={`name-${p.id}`}>
      {SCENERY[p.id]}
      <h2 id={`name-${p.id}`}>{p.name}</h2>
      <ul className="spots">
        {UNITS.filter((u) => u.place === p.id).map((u) => <Spot key={u.id} unit={u} lit={u.term === term} stars={stars[u.id] ?? 0} />)}
      </ul>
    </section>
  );

  return (
    <div className="world">
      <nav className="rail" aria-label="높이로 찾아가기">
        {PLACES.map((p, i) => (
          <span key={p.id}>
            {i === 2 && <button type="button" className={here === 'ground' ? 'on' : ''} onClick={() => go('ground')}>단원 고르기</button>}
            <button type="button" className={here === p.id ? 'on' : ''} onClick={() => go(p.id)}>
              {p.name}{mine.some((u) => u.place === p.id) && <i title={`${termName(term)} 단원이 있어요`} />}
            </button>
          </span>
        ))}
      </nav>
      {PLACES.slice(0, 2).map(section)}
      <section id="place-ground" className="place ground" ref={ground}>
        {SCENERY.ground}
        <div className="panel">
          <h1>땅속에서 우주까지,<br />실험하며 알아내요</h1>
          <div className="terms" role="group" aria-label="학년과 학기 고르기">
            {TERMS.map((t) => <button type="button" key={t} aria-pressed={t === term} aria-label={termName(t)} onClick={() => onTerm(t)}>{t}</button>)}
          </div>
          <ol className="term-units" aria-label={`${termName(term)} 단원`}>
            {mine.map((u) => {
              const inside = <><Thing id={u.id} /><span><b>{u.title}</b><small>{u.ready ? PLACES.find((p) => p.id === u.place)!.name : '곧 나와요'}</small></span>{(stars[u.id] ?? 0) > 0 && <Stars n={stars[u.id]} />}</>;
              return <li key={u.id}>{u.ready ? <a href={`#/${u.id}`}>{inside}</a> : <div>{inside}</div>}</li>;
            })}
          </ol>
          <div className="lift">
            {mine.some((u) => u.ready) && <a href={`#/sheets/${term}`}>관찰 기록지 인쇄</a>}
            <button type="button" onClick={() => go('sky')}><span aria-hidden="true">↑</span> 하늘과 우주로</button>
            <button type="button" onClick={() => go('forest')}><span aria-hidden="true">↓</span> 마을과 땅속으로</button>
          </div>
        </div>
      </section>
      {PLACES.slice(2).map(section)}
    </div>
  );
}
