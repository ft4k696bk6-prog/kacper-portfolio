"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { countyId } from "@/content/decision-resources";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Link2, Search, X } from "lucide-react";
import {
  areaName, asText, bins, byCode, compare, counties, groups, mapOutline, national, readSelection,
  reportSummary, searchCounties, segmentLabel, shade, shareSelection, type Segment,
} from "@/lib/regon";

type Props = { en: boolean };
type Sort = "current" | "change" | "rate";

function readFilters() {
  const { code, group } = readSelection(window.location.hash);
  return { code, group };
}

export function MarketExplorer({ en }: Props) {
  const t = (pl: string, eng: string) => en ? eng : pl;
  const { n, diff, pct } = useMemo(() => asText(en), [en]);
  const id = en ? "rm-en-" : "rm-pl-";
  const [code, pick] = useState("");
  const [hover, peek] = useState("");
  const [group, setGroup] = useState<Segment>("10+");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [resultIndex, setResultIndex] = useState(0);
  const [sort, setSort] = useState<Sort>("current");
  const [descending, setDescending] = useState(true);
  const [page, setPage] = useState(0);
  const [shared, setShared] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const map = useRef<HTMLElement>(null);

  useEffect(() => {
    const chapter = map.current?.closest(".portfolio-detail");
    function restore() {
      if (chapter?.hasAttribute("hidden")) return;
      const current = readFilters();
      pick(current.code);
      setGroup(current.group);
      peek("");
      setQuery("");
      setPage(0);
      setResultIndex(0);
      setSearchOpen(false);
      setShared("");
      if (current.code || /^#size=/.test(location.hash)) {
        requestAnimationFrame(() => {
          if (!chapter?.hasAttribute("hidden")) map.current?.scrollIntoView({ block: "start", behavior:"instant" });
        });
      }
    }
    restore();
    window.addEventListener("hashchange", restore);
    // The portfolio keeps earlier pages mounted for Back. Only resync a
    // retained map when it becomes visible again, including city links.
    const visibility = new MutationObserver(restore);
    if (chapter) visibility.observe(chapter, { attributes:true, attributeFilter:["hidden"] });
    return () => {
      visibility.disconnect();
      window.removeEventListener("hashchange", restore);
    };
  }, []);

  const result = useMemo(() => reportSummary(group), [group]);
  const shown = byCode.get(hover || code);
  const loc = shown?.series ?? national;
  const info = compare(loc, group);
  const selection = segmentLabel(group, en);
  const label = shown ? areaName(shown, en) : t("Polska", "Poland");
  const matches = useMemo(() => searchCounties(query), [query]);
  const choices = matches.slice(0, 7);
  const expand = searchOpen && !!query;
  const order = useMemo(() => {
    const list = result.rows.filter(row => matches.includes(row.area));
    return list.sort((a,b) => {
      const x = a[sort], y = b[sort];
      if (x === null || y === null) return Number(x === null) - Number(y === null);
      return (x-y) * (descending ? -1 : 1) || a.area.code.localeCompare(b.area.code);
    });
  }, [result, matches, sort, descending]);
  const limit = 10;
  const pages = Math.ceil(order.length/limit);
  const ring = shown?.shape;
  const series = groups.slice(2).map(key => ({ key, ...compare(loc, key) }));
  const top = Math.max(1,...series.map(v => v.current));

  function changeView(next: string, key: Segment, scroll = false) {
    pick(next);
    peek("");
    setGroup(key);
    setShared("");
    setPage(0);
    setSearchOpen(false);
    setQuery("");
    setResultIndex(0);
    const hash = shareSelection(next, key, en);
    history.replaceState(history.state, "", location.pathname + location.search + hash);
    if (scroll) {
      map.current?.focus({ preventScroll:true });
      map.current?.scrollIntoView({ block:"start" });
    }
  }

  function choose(candidate: string, fromList = false) {
    changeView(candidate, group, fromList);
    search.current?.blur();
  }

  async function share() {
    const url = location.origin + location.pathname + shareSelection(code,group,en);
    try {
      await navigator.clipboard.writeText(url);
      setShared("ok");
    } catch { setShared(url); }
  }

  function sortHeading(key: Sort, name: string) {
    const active = sort === key;
    return <th scope="col" aria-sort={active ? descending ? "descending" : "ascending" : undefined}>
      <button type="button" onClick={() => {
        setSort(key);
        setDescending(!active || !descending);
        setPage(0);
      }}>{name}{active && (descending ? <ArrowDown size={14} aria-hidden /> : <ArrowUp size={14} aria-hidden />)}</button>
    </th>;
  }

  return <>
    <section className="rm-interactive" data-fragment-context="" ref={map} id={id+"region"} aria-label={t("Porównanie powiatów", "County comparison")} tabIndex={-1}>
      <div className="rm-controls">
        <div className="rm-find" onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) setSearchOpen(false);
        }}>
          <label htmlFor={id+"filter"}>{t("Miasto, powiat lub województwo", "City, county or province")}</label>
          <div className="rm-search">
            <Search size={18} aria-hidden/>
            <input id={id+"filter"} type="text" role="combobox" value={query} ref={search} maxLength={90} autoComplete="off"
              aria-expanded={expand} aria-controls={expand ? id+"matches" : undefined} aria-autocomplete="list"
              aria-activedescendant={expand && choices[resultIndex] ? id+"area-" + choices[resultIndex].code : undefined}
              placeholder={t("Wpisz nazwę lub kod TERYT", "Enter a place or TERYT code")}
              onFocus={() => setSearchOpen(true)}
              onChange={event => {
                setQuery(event.target.value); setResultIndex(0); setPage(0); setSearchOpen(true);
              }}
              onKeyDown={e => {
                if (e.key==="Escape") { setSearchOpen(false); return; }
                if (e.key==="Enter" && expand && choices[resultIndex]) {
                  e.preventDefault(); choose(choices[resultIndex].code, true);
                }
                if (choices.length && query && ["ArrowUp","ArrowDown"].includes(e.key)) {
                  e.preventDefault();
                  setSearchOpen(true);
                  const index = (resultIndex + (e.key === "ArrowUp" ? -1 : 1) + choices.length) % choices.length;
                  setResultIndex(index);
                  document.getElementById(id+"area-"+choices[index].code)?.scrollIntoView({ block:"nearest" });
                }
              }}/>
            {query && <button type="button" aria-label={t("Wyczyść", "Clear")} onClick={()=>{
              setQuery(""); setResultIndex(0); setPage(0); search.current?.focus();
            }}><X size={18} aria-hidden/></button>}
          </div>
          {expand && <ul id={id+"matches"} role="listbox" aria-label={t("Wyniki", "Results")}>
            {choices.map((item, index) => <li key={item.code} role="option" aria-selected={index === resultIndex}
              id={id+"area-" + item.code} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(item.code, true)}>
              {areaName(item,en)} <small>{item.province} · {item.code}</small>
            </li>)}
            {!choices.length && <li role="option" aria-disabled="true" aria-selected="false">{t("Nie znaleziono. Spróbuj nazwy powiatu.", "No match. Try a county name.")}</li>}
          </ul>}
        </div>
        <div className="rm-options">
          <span id={id+"group-label"}>{t("Liczba pracujących", "People working in the entity")}</span>
          <div role="group" aria-labelledby={id+"group-label"}>{groups.map(key =>
            <button type="button" data-size={key} aria-pressed={key === group} key={key} onClick={()=>changeView(code,key)}>
              {segmentLabel(key,en)}
            </button>)}</div>
        </div>
      </div>
      <div className="rm-grid">
        <div className="rm-board">
          <div className="rm-plot-heading">
            <span>{t("Zmiana rok do roku", "Year-on-year change")} · {selection}</span>
            <span>09/25 — 09/26</span>
          </div>
          <div className="rm-quick" aria-hidden="true">
            <span>{label}</span>
            <b>{n(info.current)} <span data-gain={Math.sign(info.change)}>{pct(info.rate)}</span></b>
          </div>
          <svg className="rm-plot" viewBox={mapOutline} role="img"
            aria-label={t("Mapa zmiany liczby podmiotów w 380 powiatach. Wybierz miejsce w wyszukiwarce lub w tabeli.", "Change in registrations across 380 counties. Search for a location or use the table.")}
            onPointerLeave={()=>peek("")} onPointerCancel={()=>peek("")}>
            {result.rows.map(({ area, rate }) => <path key={area.code} id={countyId(area.code,en)} d={area.shape[0]} data-area={area.code}
              fill={bins[shade(rate)]} fillRule="evenodd" stroke="#152329" strokeWidth="1.25" strokeLinejoin="round"
              onPointerMove={e=>{ if(e.pointerType==="mouse" && (e.movementX || e.movementY)) peek(area.code); }}
              onPointerLeave={()=>peek("")} onClick={()=>choose(area.code)}/>)}
            {ring && <g pointerEvents="none">
              <path d={ring[0]} fill="none" stroke="#071014" strokeWidth="6"/>
              <path d={ring[0]} fill="none" stroke="#fff9ee" strokeWidth="3.5"/>
              <circle cx={ring[1]} cy={ring[2]} r="6" fill="#0a1416" stroke="white" strokeWidth="3"/>
            </g>}
          </svg>
          <div className="rm-key" aria-hidden>{bins.slice(0,7).map(color=><i style={{ backgroundColor:color }} key={color}/>)}</div>
          <div className="rm-key-scale"><span>&lt; −3%</span><span>−1%</span><span>0%</span><span>+1%</span><span>&gt; +3%</span></div>
          <div className="rm-note">{t("Wskaż powiat lub wybierz go z listy. Kliknięcie zapisuje wybór w linku.", "Point to a county or choose one from the list. Click to keep your selection.")}</div>
          {result.rows.some(x=>x.rate===null) && <small className="rm-muted">{t("Grafitowy kolor oznacza brak podstawy do obliczenia zmiany procentowej.", "Charcoal indicates a zero starting count, so a percentage is unavailable.")}</small>}
        </div>
        <div className="rm-result" data-regon-result={shown?.code ?? "PL"} data-regon-size={group}>
          <div aria-live={hover ? "off" : "polite"} aria-atomic="true">
            <div className="rm-local">{shown ? shown.province + " · " + shown.code : t("Dane krajowe GUS", "National totals from Statistics Poland")}</div>
            <h2>{label}</h2>
            <div className="rm-numeral">{n(info.current)} <span className="rm-trend" data-gain={Math.sign(info.change)}>{pct(info.rate)}</span></div>
            <p>{group === "all" ? t("Wszystkie podmioty", "All entities") : t("Liczba pracujących", "People working in each entity") + " · " + selection} · 09/2026</p>
            <dl className="rm-change">
              <div><dt>09/2025</dt><dd>{n(info.previous)}</dd></div>
              <div><dt>{t("Zmiana", "Change")}</dt><dd>{diff(info.change)}</dd></div>
            </dl>
          </div>
          <div className="rm-breakdown">
            <h3>{t("Podmioty według wielkości", "Entities by size")} · 09/2026</h3>
            {series.map(item => <button key={item.key} type="button" aria-pressed={item.key===group} onClick={()=>changeView(code,item.key)}>
              <span>{segmentLabel(item.key,en)}</span>
              <span className="rm-track"><i style={{ width: item.current/top*100+"%" }}/></span>
              <b>{n(item.current)}</b></button>)}
          </div>
          <div className="rm-shortcuts">
            <button type="button" onClick={share}>{shared==="ok"?<Check size={16} aria-hidden/>:<Link2 size={16} aria-hidden/>}
            {shared==="ok"?t("Skopiowano","Copied"):t("Kopiuj link", "Copy link")}</button>
            {code && <button type="button" onClick={()=>changeView("",group)}>{t("Cała Polska", "All Poland")}</button>}
          </div>
          {shared && shared!=="ok" && <label className="rm-copy">{t("Link do skopiowania", "Link to copy")}<input type="text" readOnly value={shared} onFocus={e=>e.target.select()}/></label>}
        </div>
      </div>
      <div className="rm-counts">
        <span>{t("Powiaty i miasta", "Counties and cities")} · {selection}</span>
        <b>{result.counts.up} <small>{t("wzrost", "up")}</small></b>
        <b>{result.counts.same} <small>{t("bez zmian", "unchanged")}</small></b>
        <b>{result.counts.down} <small>{t("spadek", "down")}</small></b>
      </div>
    </section>
    <section className="rm-table" id={id+"table"}>
      <h2>{t("Porównanie powiatów", "Compare counties")}</h2>
      <p>{t("Kliknij nazwę, żeby wyświetlić szczegóły. Sortuj według liczby wpisów lub zmiany w ciągu roku.", "Select a name to view the details. Sort by the number of registered entities or by annual change.")}</p>
      <div className="rm-table-info">
        <span aria-live="polite">{selection} · {order.length} {t("z", "of")} {counties.length}</span>
        <button type="button" onClick={()=>{map.current?.scrollIntoView({block:"start"});search.current?.focus({preventScroll:true});}}>
          {t("Wyszukaj region", "Find a region")}</button>
      </div>
      {order.length ? <table>
        <caption className="sr-only">{t("Podmioty REGON według powiatu", "REGON entities by county")} · {selection}</caption>
        <thead><tr><th scope="col">{t("Powiat lub miasto", "County or city")}</th>
          {sortHeading("current","09/26")}{sortHeading("change",t("Zmiana","Change"))}{sortHeading("rate","%")}
        </tr></thead>
        <tbody>{order.slice(page*limit,(page+1)*limit).map(row=><tr key={row.area.code} data-regon-row={row.area.code} data-active={row.area.code===code}>
          <th scope="row"><button type="button" onClick={()=>changeView(row.area.code,group,true)}>
            {areaName(row.area,en)}<small>{row.area.province} · {row.area.code}</small>
          </button></th><td>{n(row.current)}</td><td>{diff(row.change)}</td><td data-gain={Math.sign(row.change)}>{pct(row.rate)}</td>
        </tr>)}</tbody>
      </table> : <p>{t("Brak pasujących jednostek. Zmień wyszukiwany tekst.", "No matches. Change your search.")}</p>}
      {pages>1 && <div className="rm-paging">
        <button type="button" aria-label={t("Poprzednia strona", "Previous page")} disabled={!page} onClick={()=>setPage(page-1)}><ChevronLeft size={18} aria-hidden/></button>
        <span aria-live="polite">{page+1} / {pages}</span>
        <button type="button" aria-label={t("Następna strona", "Next page")} disabled={page===pages-1} onClick={()=>setPage(page+1)}><ChevronRight size={18} aria-hidden/></button>
      </div>}
    </section>
  </>;
}
