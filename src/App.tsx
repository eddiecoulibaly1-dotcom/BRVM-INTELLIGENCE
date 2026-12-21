import { useMemo, useState } from "react";
import { createSimulationPortfolio, getSimulationSummary } from "./domain/simulation-portfolio.mjs";
import { getAiReadinessSummary } from "./domain/ai-model-routing.mjs";
import { BRVM_BOC_2026_12_18, validateBrvmBulletinSnapshot } from "./domain/brvm-bulletin-snapshot.mjs";
import { BRVM_SESSION_STATUS_2026_12_21, validateBrvmSessionStatus } from "./domain/brvm-session-status.mjs";
import { BRVM_INDEX_HISTORY } from "./domain/brvm-index-history.mjs";
import { BRVM_MARKET_ACTIVITY_2026_12_17, validateBrvmMarketActivity } from "./domain/brvm-market-activity.mjs";
import { BRVM_MARKET_TOTALS_2026_12_18, validateBrvmMarketTotals } from "./domain/brvm-market-totals.mjs";
import { BRVM_MARKET_LEADERS_2026_12_18, validateBrvmMarketLeaders } from "./domain/brvm-market-leaders.mjs";
import { UMOA_CI_ADJUDICATION_2026_12_15 } from "./domain/umoa-adjudication-fixtures.mjs";
import { Activity, Bell, BriefcaseBusiness, ChartNoAxesCombined, CircleHelp, Coins, LayoutDashboard, Search, ShieldCheck, Wallet } from "lucide-react";

const instrumentUniverse = [
  { id: "equities", name: "Actions cotées", market: "BRVM", status: "Connecteur à configurer", quote: "Non disponible" },
  { id: "sovereign-bonds", name: "Obligations souveraines", market: "UEMOA", status: "Connecteur à configurer", quote: "Non disponible" },
  { id: "corporate-bonds", name: "Obligations d’entreprises", market: "UEMOA", status: "Connecteur à configurer", quote: "Non disponible" },
  { id: "treasury", name: "Bons et obligations du Trésor (BAT/OAT)", market: "UEMOA", status: "Connecteur à configurer", quote: "Non disponible" },
  { id: "funds", name: "OPCVM", market: "UEMOA", status: "Connecteur à configurer", quote: "Non disponible" }
];

function App() {
  const [capital, setCapital] = useState(500000);
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () => instrumentUniverse.filter(x => (x.name + x.market + x.status).toLowerCase().includes(query.toLowerCase())),
    [query]
  );
  const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
  const portfolio = useMemo(() => createSimulationPortfolio({ initialCapital: capital }), [capital]);
  const portfolioSummary = useMemo(() => getSimulationSummary(portfolio), [portfolio]);
  const aiReadiness = useMemo(() => getAiReadinessSummary([]), []);
  const bulletinStatus = useMemo(() => validateBrvmBulletinSnapshot(BRVM_BOC_2026_12_18), []);
  const sessionStatus = useMemo(() => validateBrvmSessionStatus(BRVM_SESSION_STATUS_2026_12_21), []);
  const marketActivityStatus = useMemo(() => validateBrvmMarketActivity(BRVM_MARKET_ACTIVITY_2026_12_17), []);
  const marketTotalsStatus = useMemo(() => validateBrvmMarketTotals(BRVM_MARKET_TOTALS_2026_12_18), []);
  const marketLeadersStatus = useMemo(() => validateBrvmMarketLeaders(BRVM_MARKET_LEADERS_2026_12_18), []);

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">B</div><div><b>BRVM</b><span>INTELLIGENCE</span></div></div>
      <div className="workspace-label">ESPACE INVESTISSEUR</div>
      <nav>
        <a className="active"><LayoutDashboard size={18}/> Vue d’ensemble</a>
        <a><ChartNoAxesCombined size={18}/> Marché BRVM</a>
        <a><Coins size={18}/> Obligations & OPCVM</a>
        <a><BriefcaseBusiness size={18}/> Mon portefeuille</a>
        <a><Activity size={18}/> Radar rendement</a>
      </nav>
      <div className="sidebar-bottom"><ShieldCheck size={17}/><span>Cadre de fiabilité<br/><small>Aucune cotation inventée</small></span></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div><span className="eyebrow">MARCHÉS FINANCIERS · UEMOA</span><h1>Vue d’ensemble</h1></div>
        <div className="top-actions"><span className="market-status" title={sessionStatus.valid ? `Statut BRVM observé le ${BRVM_SESSION_STATUS_2026_12_21.observedAt}; dernières données du ${BRVM_SESSION_STATUS_2026_12_21.latestMarketDataDate}. Flux temps réel non connecté.` : "Statut de séance non validé"}><i/> {sessionStatus.valid ? (BRVM_SESSION_STATUS_2026_12_21.sessionStatus === "closed" ? "Séance fermée · données au 18/12" : "Séance ouverte · données différées") : "Statut de séance non vérifié"}</span><button className="icon-btn" aria-label="Notifications"><Bell size={18}/></button><div className="avatar">BI</div></div>
      </header>

      <section className="welcome">
        <div><p className="eyebrow light">VOTRE CENTRE DE DÉCISION</p><h2>Investir avec méthode.<br/><em>Décider avec confiance.</em></h2><p className="welcome-copy">Une lecture structurée des opportunités de la BRVM et des marchés UEMOA.</p></div>
        <div className="welcome-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="chart-line">↗</div></div>
      </section>

      <section className="metrics">
        <article className="metric"><div className="metric-head"><span>Capital de simulation</span><Wallet size={17}/></div><strong>{fmt(capital)}</strong><small>Portefeuille virtuel · FCFA</small></article>
        <article className="metric"><div className="metric-head"><span>Profil de risque</span><ShieldCheck size={17}/></div><strong>Équilibré</strong><small>Horizon et tolérance à préciser</small></article>
        <article className="metric"><div className="metric-head"><span>Univers couvert</span><ChartNoAxesCombined size={17}/></div><strong>BRVM · UEMOA</strong><small>5 catégories d’instruments prévues</small></article>
      </section>

      <section className="panel market-panel index-snapshot">
        <div className="panel-title"><div><span className="eyebrow">PUBLICATION OFFICIELLE · BOC N°{BRVM_BOC_2026_12_18.bulletinNumber}</span><h3>Indices BRVM — clôture documentée</h3></div><span className="market-status"><i/> Historique vérifié</span></div>
        <p className="data-note">Séance du {new Date(BRVM_BOC_2026_12_18.observedDate + "T00:00:00Z").toLocaleDateString("fr-FR", { timeZone: "UTC" })} · Source : {BRVM_BOC_2026_12_18.source.name}. Ces niveaux ne sont pas des cotations en temps réel.</p>
        {bulletinStatus.valid ? <div className="metrics">{BRVM_BOC_2026_12_18.indices.map(index => <article className="metric" key={index.code}><div className="metric-head"><span>{index.label}</span><ChartNoAxesCombined size={17}/></div><strong>{new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(index.close)} pts</strong><small>Jour {index.dailyChangePct > 0 ? "+" : ""}{index.dailyChangePct.toFixed(2)} % · Année {index.annualChangePct > 0 ? "+" : ""}{index.annualChangePct.toFixed(2)} %</small></article>)}</div> : <div className="data-note">Le relevé documentaire n'a pas passé les contrôles de validation.</div>}
        <div className="data-note"><a href={BRVM_BOC_2026_12_18.source.url} target="_blank" rel="noreferrer">Consulter le bulletin officiel n°{BRVM_BOC_2026_12_18.bulletinNumber}</a> · Publication du {BRVM_BOC_2026_12_18.source.publishedDate} · Flux temps réel : non connecté.</div>
      </section>

      <section className="panel market-panel">
        <div className="panel-title"><div><span className="eyebrow">SÉRIES DOCUMENTAIRES</span><h3>Historique des indices publiés</h3></div><span className="market-status"><i/> 5 bulletins vérifiés</span></div>
        <p className="data-note">Séances publiées uniquement : aucune valeur intermédiaire n’est interpolée. Les niveaux sont exprimés en points d’indice, pas en FCFA.</p>
        <div className="table-wrap"><table><thead><tr><th>SÉANCE</th><th>COMPOSITE</th><th>BRVM 30</th><th>PRESTIGE</th><th>SOURCE</th></tr></thead><tbody>
          {BRVM_INDEX_HISTORY.map(snapshot => <tr key={snapshot.observedDate}>
            <td><b>{new Date(snapshot.observedDate + "T00:00:00Z").toLocaleDateString("fr-FR", { timeZone: "UTC" })}</b><small>BOC n°{snapshot.bulletinNumber}</small></td>
            {snapshot.indices.map(index => <td key={index.code}>{index.close.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<small>{index.dailyChangePct > 0 ? "+" : ""}{index.dailyChangePct.toFixed(2)} % jour</small></td>)}
            <td><a href={snapshot.sourceUrl} target="_blank" rel="noreferrer">Bulletin officiel ↗</a></td>
          </tr>)}
        </tbody></table></div>
        <div className="data-note">Historique partiel : 04, 11, 14, 16 et 18 décembre 2026. Source officielle conservée pour chaque séance. Flux continu : non connecté.</div>
      </section>

      {marketActivityStatus.valid ? (
      <section className="panel market-panel">
        <div className="panel-title"><div><span className="eyebrow">ACTIVITÉ DOCUMENTÉE · BOC N°241</span><h3>Liquidité et breadth du marché</h3></div><span className="market-status"><i/> Séance du 17/12/2026</span></div>
        <p className="data-note">Source : Bulletin officiel BRVM n°241, page 1. Photographie historique ; ce n’est pas un flux temps réel.</p>
        <div className="metrics">
          <article className="metric"><div className="metric-head"><span>Valeur transigée — actions</span><Activity size={17}/></div><strong>{new Intl.NumberFormat("fr-FR").format(963434082)} FCFA</strong><small>Volume : 706 523 · 45 titres</small></article>
          <article className="metric"><div className="metric-head"><span>Capitalisation actions</span><Coins size={17}/></div><strong>{new Intl.NumberFormat("fr-FR").format(18655102249851)} FCFA</strong><small>Clôture du 17 décembre 2026</small></article>
          <article className="metric"><div className="metric-head"><span>Valeur transigée — obligations</span><Activity size={17}/></div><strong>{new Intl.NumberFormat("fr-FR").format(9376333)} FCFA</strong><small>Volume : 1 033 · 12 titres</small></article>
        </div>
        <div className="data-note">Actions : 4 en hausse, 33 en baisse, 8 inchangées. Obligations : 1 en hausse, 2 en baisse, 9 inchangées. Les marchés restent séparés.</div>
        <div className="data-note"><a href="https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261217.pdf" target="_blank" rel="noreferrer">Consulter le bulletin officiel n°241 ↗</a></div>
      </section>

      ) : <section className="panel"><p className="data-note">Les indicateurs d’activité ne passent pas les contrôles de cohérence.</p></section>}

            {marketTotalsStatus.valid ? (
<section className="panel market-panel">
        <div className="panel-title"><div><span className="eyebrow">ACTIVITÉ GLOBALE · BOC N°242</span><h3>Vue d’ensemble des marchés</h3></div><span className="market-status"><i/> Séance du 18/12/2026</span></div>
        <p className="data-note">Totaux publiés en page 1 du bulletin officiel. Les montants sont conservés au niveau agrégé : aucune ventilation non publiée n’est estimée.</p>
        <div className="metrics">
          <article className="metric"><div className="metric-head"><span>Valeur totale des transactions</span><Activity size={17}/></div><strong>{new Intl.NumberFormat("fr-FR").format(BRVM_MARKET_TOTALS_2026_12_18.transactionValueXof)} FCFA</strong><small>Marché global · séance documentée</small></article>
          <article className="metric"><div className="metric-head"><span>Capitalisation actions</span><Coins size={17}/></div><strong>{new Intl.NumberFormat("fr-FR").format(BRVM_MARKET_TOTALS_2026_12_18.equityCapitalizationXof)} FCFA</strong><small>Marché actions · clôture</small></article>
          <article className="metric"><div className="metric-head"><span>Capitalisation obligations</span><Coins size={17}/></div><strong>{new Intl.NumberFormat("fr-FR").format(BRVM_MARKET_TOTALS_2026_12_18.bondCapitalizationXof)} FCFA</strong><small>Marché obligataire · clôture</small></article>
        </div>
        <div className="data-note"><a href={BRVM_MARKET_TOTALS_2026_12_18.source.url} target="_blank" rel="noreferrer">Consulter le BOC n°242, page {BRVM_MARKET_TOTALS_2026_12_18.source.page} ↗</a> · Flux temps réel : non connecté.</div>
      </section>
      ) : <section className="panel"><p className="data-note">Les totaux du bulletin n°242 n’ont pas passé les contrôles de validation.</p></section>}

      {marketLeadersStatus.valid ? (
      <section className="panel market-panel">
        <div className="panel-title"><div><span className="eyebrow">PALMARÈS DOCUMENTAIRE · BOC N°{BRVM_MARKET_LEADERS_2026_12_18.bulletinNumber}</span><h3>Valeurs les plus et moins performantes</h3></div><span className="market-status"><i/> Clôture du 18/12/2026</span></div>
        <p className="data-note">Cours de clôture et variations reproduits du bulletin officiel, page 2. Photographie historique, non assimilable à une cotation temps réel ni à une recommandation.</p>
        <div className="content-grid">
          <div><h4>Top 5</h4><div className="table-wrap"><table><thead><tr><th>SYMBOLE</th><th>CLÔTURE</th><th>VARIATION</th></tr></thead><tbody>{BRVM_MARKET_LEADERS_2026_12_18.top.map(row => <tr key={row.symbol}><td><b>{row.symbol}</b></td><td>{new Intl.NumberFormat("fr-FR").format(row.closeXof)} FCFA</td><td>{row.dailyChangePct > 0 ? "+" : ""}{row.dailyChangePct.toFixed(2)} %</td></tr>)}</tbody></table></div></div>
          <div><h4>Flop 5</h4><div className="table-wrap"><table><thead><tr><th>SYMBOLE</th><th>CLÔTURE</th><th>VARIATION</th></tr></thead><tbody>{BRVM_MARKET_LEADERS_2026_12_18.bottom.map(row => <tr key={row.symbol}><td><b>{row.symbol}</b></td><td>{new Intl.NumberFormat("fr-FR").format(row.closeXof)} FCFA</td><td>{row.dailyChangePct.toFixed(2)} %</td></tr>)}</tbody></table></div></div>
        </div>
        <div className="data-note"><a href={BRVM_MARKET_LEADERS_2026_12_18.source.url} target="_blank" rel="noreferrer">Bulletin officiel n°{BRVM_MARKET_LEADERS_2026_12_18.bulletinNumber}, page {BRVM_MARKET_LEADERS_2026_12_18.source.page} ↗</a> · Source publiée le {BRVM_MARKET_LEADERS_2026_12_18.source.publishedDate} · Flux continu non connecté.</div>
      </section>
      ) : <section className="panel"><p className="data-note">Le palmarès BRVM n’a pas passé les contrôles de provenance.</p></section>}

      <section className="panel market-panel">
        <div className="panel-title"><div><span className="eyebrow">RADAR SOUVERAIN · ADJUDICATION PRIMAIRE</span><h3>Bons et obligations du Trésor — Côte d’Ivoire</h3></div><span className="market-status"><i/> Document officiel vérifié</span></div>
        <p className="data-note">Adjudication du 15/12/2026 · Date de valeur 16/12/2026. Les taux ci-dessous sont des rendements moyens pondérés d’adjudication primaire lorsqu’ils sont publiés : ils ne constituent ni des rendements secondaires actuels, ni des prix négociables.</p>
        <div className="table-wrap"><table><thead><tr><th>INSTRUMENT / ISIN</th><th>ÉCHÉANCE</th><th>TAUX FACIAL</th><th>RENDEMENT ADJUGÉ</th><th>MONTANT RETENU</th></tr></thead><tbody>
          {UMOA_CI_ADJUDICATION_2026_12_15.issues.map(issue => <tr key={issue.isin}>
            <td><b>{issue.type} · {issue.tenorLabel}</b><small>{issue.isin}</small></td>
            <td>{new Date(issue.maturityDate + "T00:00:00Z").toLocaleDateString("fr-FR", { timeZone: "UTC" })}</td>
            <td>{issue.couponRatePercent == null ? "Non applicable / non publié" : issue.couponRatePercent.toFixed(2) + " %"}</td>
            <td>{issue.weightedAverageYieldPercent == null ? "Non publié" : issue.weightedAverageYieldPercent.toFixed(2) + " %"}<small>Adjudication primaire</small></td>
            <td>{new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(issue.acceptedMillionsXof)} M FCFA</td>
          </tr>)}
        </tbody></table></div>
        <div className="data-note">Les soumissions retenues ne sont pas une disponibilité actuelle à l’achat. Les rendements absents restent non disponibles. Source : UMOA-Titres, compte rendu d’adjudication du 15 décembre 2026.</div>
        <div className="data-note"><a href={UMOA_CI_ADJUDICATION_2026_12_15.source.url} target="_blank" rel="noreferrer">Consulter le compte rendu officiel UMOA-Titres ↗</a> · Données documentaires historiques · Marché secondaire non connecté.</div>
      </section>

      <section className="content-grid">
        <div className="panel market-panel">
          <div className="panel-title"><div><span className="eyebrow">UNIVERS D’INVESTISSEMENT</span><h3>Catalogue des instruments</h3></div><label className="search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher une catégorie"/></label></div>
          <div className="table-wrap"><table><thead><tr><th>CATÉGORIE</th><th>UNIVERS</th><th>CONNECTIVITÉ</th><th>DERNIÈRE COTATION</th></tr></thead><tbody>
            {filtered.map(row => <tr key={row.id}><td><b>{row.name}</b><small>Univers prévu au MVP</small></td><td>{row.market}</td><td>{row.status}</td><td>{row.quote}</td></tr>)}
          </tbody></table></div>
          {filtered.length === 0 && <div className="data-note">Aucune catégorie ne correspond à cette recherche.</div>}
          <div className="data-note"><CircleHelp size={15}/> Aucune source de marché authentifiée n’est connectée. Les cours et rendements restent volontairement non disponibles.</div>
        </div>

        <div className="panel simulator">
          <span className="eyebrow">SIMULATEUR INITIAL</span><h3>Votre capital de départ</h3><p>Modifiez le montant pour préparer vos scénarios de portefeuille virtuel.</p>
          <div className="capital-value">{fmt(capital)}</div>
          <input className="range" type="range" min="100000" max="5000000" step="50000" value={capital} onChange={e => setCapital(Number(e.target.value))}/>
          <div className="range-labels"><span>100 000</span><span>5 000 000 FCFA</span></div>
          <div className="allocation"><div><span>Profil</span><b>Équilibré</b></div><div><span>Ordres réels</span><b>Non activés</b></div></div>
          <div className="allocation"><div><span>Trésorerie virtuelle</span><b>{fmt(portfolioSummary.cash)}</b></div><div><span>Montant investi</span><b>{fmt(portfolioSummary.invested)}</b></div></div>
          <p className="data-note">Le portefeuille affiché est initialisé par le moteur métier local. Aucune position n’est créée tant qu’une cotation vérifiée n’est pas disponible.</p>
          <button className="primary-btn" onClick={() => setCapital(500000)}>Réinitialiser à 500 000 FCFA</button>
        </div>
      </section>
      <section className="panel ai-panel">
        <div className="panel-title">
          <div><span className="eyebrow">INTELLIGENCE ARTIFICIELLE</span><h3>Orchestration multi-modèles</h3></div>
          <span className="market-status"><i/> IA non connectée</span>
        </div>
        <p>Une IA spécialisée par tâche, avec relecture contradictoire. Les calculs financiers restent déterministes ; les modèles expliquent les résultats et signalent les incertitudes.</p>
        <div className="data-note"><CircleHelp size={15}/> {aiReadiness.routes.length} parcours d'analyse configurés dans le code. Aucun fournisseur IA ni modèle externe n'est actuellement connecté ; aucune réponse générée n'est présentée comme une analyse réelle.</div>
      </section>
      <footer>BRVM INTELLIGENCE <span>Prototype · Données de marché non connectées · Simulation uniquement</span></footer>
    </main>
  </div>;
}

export default App;
