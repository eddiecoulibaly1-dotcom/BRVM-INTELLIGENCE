import { useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Bell, BriefcaseBusiness, ChartNoAxesCombined, CircleHelp, Coins, LayoutDashboard, Search, ShieldCheck, Wallet } from "lucide-react";

const watchlist = [
  { ticker: "BOA CI", name: "Bank of Africa Côte d’Ivoire", sector: "Banques", price: "6 100", change: "+1,42%", positive: true, tag: "Action" },
  { ticker: "SNTS", name: "Sonatel", sector: "Télécommunications", price: "24 500", change: "+0,82%", positive: true, tag: "Action" },
  { ticker: "SIBC", name: "SIB Côte d’Ivoire", sector: "Banques", price: "5 250", change: "−0,38%", positive: false, tag: "Action" },
  { ticker: "OBL. ÉTAT", name: "Obligation souveraine UEMOA", sector: "Obligations", price: "—", change: "À documenter", positive: true, tag: "Obligation" }
];

function App() {
  const [capital, setCapital] = useState(500000);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => watchlist.filter(x => (x.ticker + x.name + x.sector).toLowerCase().includes(query.toLowerCase())), [query]);
  const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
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
      <div className="sidebar-bottom"><ShieldCheck size={17}/><span>Données vérifiées<br/><small>Sources & dates affichées</small></span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">MARCHÉS FINANCIERS · UEMOA</span><h1>Vue d’ensemble</h1></div><div className="top-actions"><span className="market-status"><i/> Mode démonstration</span><button className="icon-btn" aria-label="Notifications"><Bell size={18}/></button><div className="avatar">EC</div></div></header>
      <section className="welcome"><div><p className="eyebrow light">VOTRE CENTRE DE DÉCISION</p><h2>Investir avec méthode.<br/><em>Décider avec confiance.</em></h2><p className="welcome-copy">Une lecture structurée des opportunités de la BRVM et des marchés UEMOA.</p></div><div className="welcome-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="chart-line">↗</div></div></section>
      <section className="metrics">
        <article className="metric"><div className="metric-head"><span>Capital de simulation</span><Wallet size={17}/></div><strong>{fmt(capital)}</strong><small>Portefeuille virtuel · FCFA</small></article>
        <article className="metric"><div className="metric-head"><span>Profil de risque</span><ShieldCheck size={17}/></div><strong>Équilibré</strong><small>Horizon et tolérance à préciser</small></article>
        <article className="metric"><div className="metric-head"><span>Univers couvert</span><ChartNoAxesCombined size={17}/></div><strong>BRVM · UEMOA</strong><small>Actions, dette et placements collectifs</small></article>
      </section>
      <section className="content-grid">
        <div className="panel market-panel"><div className="panel-title"><div><span className="eyebrow">UNIVERS D’INVESTISSEMENT</span><h3>Suivi des instruments</h3></div><label className="search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un titre"/></label></div>
          <div className="table-wrap"><table><thead><tr><th>INSTRUMENT</th><th>SECTEUR</th><th>DERNIER PRIX</th><th>VARIATION</th></tr></thead><tbody>{filtered.map(row => <tr key={row.ticker}><td><b>{row.ticker}</b><small>{row.name}</small></td><td>{row.sector}</td><td>{row.price}{row.price !== "—" && <small>FCFA · indicatif</small>}</td><td className={row.positive ? "up" : "down"}>{row.positive ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {row.change}</td></tr>)}</tbody></table></div>
          <div className="data-note"><CircleHelp size={15}/> Échantillon d’interface uniquement : les lignes affichées ne constituent pas des cours de marché vérifiés.</div>
        </div>
        <div className="panel simulator"><span className="eyebrow">SIMULATEUR INITIAL</span><h3>Votre capital de départ</h3><p>Modifiez le montant pour préparer les allocations virtuelles.</p><div className="capital-value">{fmt(capital)}</div><input className="range" type="range" min="100000" max="5000000" step="50000" value={capital} onChange={e => setCapital(Number(e.target.value))}/><div className="range-labels"><span>100 000</span><span>5 000 000 FCFA</span></div><div className="allocation"><div><span>Profil</span><b>Équilibré</b></div><div><span>Ordres réels</span><b>Non activés</b></div></div><button className="primary-btn" onClick={() => setCapital(500000)}>Réinitialiser à 500 000 FCFA</button></div>
      </section>
      <footer>BRVM INTELLIGENCE <span>Prototype initial · Aucune donnée de marché en temps réel pour le moment</span></footer>
    </main>
  </div>;
}
export default App;