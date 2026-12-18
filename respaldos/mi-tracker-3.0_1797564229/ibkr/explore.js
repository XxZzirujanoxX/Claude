// Lecturas de IBKR para explorar: herramientas que usa Claude y filtros predefinidos. Nada se guarda en IBKR.
import { SERVER } from './load.js';
import { parseConnections, parseEarnings } from './ibkr.js';

const FIELDS = ['last', 'cumulative_perf_ytd', 'cumulative_perf_1y', 'cumulative_perf_5y', 'misc_statistics', 'dividend_yield'];
// Apalancados, inversos y cripto solo entran por la investigación, donde se verifica qué son.
const BLOCKED = /\b[23]X\b|\bULTRA|\bBULL\b|\bBEAR\b|INVERSE|\bSHORT\b|LEVERAG|\bDAILY\b|BITCOIN|ETHER|CRYPTO|\bBTC\b/i;
const LOOKS_ETF = /\bETF|\bFUND\b|ISHARES|VANGUARD|SPDR|INVESCO|SCHWAB|VANECK|GLOBAL X/i;
const text = v => typeof v === 'string' && v.trim() !== '';

const LIQUID = [{ code: 'avgUsdVolumeAbove', value: '50000000' }];
const etf = scanner => ({ selector: 'ETF.EQ.US', locations: ['ETF.EQ.US.MAJOR'], scanner });
export const SCREENS = Object.freeze({
  grandes: { label: 'Empresas más grandes', input: { selector: 'STK', locations: ['STK.US.MAJOR'], scanner: 'SCAN_usdMarketCap_DESC' } },
  operados: { label: 'ETFs más operados', input: etf('SCAN_avgUsdVolume_DESC') },
  rendimiento: { label: 'ETFs líquidos con mejor rendimiento a 5 años', input: { ...etf('SCAN_lipperAnnualizedPerformance5yrValue_DESC'), filters: LIQUID } },
  dividendo: { label: 'ETFs líquidos con mayor dividendo', input: { ...etf('SCAN_dividendYieldFrd_DESC'), filters: LIQUID } },
});

const call = async (mcp, tool, input) => (await mcp.callTool(SERVER, tool, input)).payload;

export async function runScreen(mcp, id) {
  const found = await call(mcp, 'preview_screener', { ...SCREENS[id].input, max_results: 50 });
  if (!Array.isArray(found?.results)) throw Object.assign(new Error('filtro'), { code: 'shape' });
  return found.results.map(r => ({ id: String(r.contract_id), symbol: r.contract_description, name: r.company_name }));
}

export async function searchTopics(mcp, query) {
  const found = await call(mcp, 'search_investment_topics', { query: String(query), max: 8 });
  if (!Array.isArray(found?.themes)) throw Object.assign(new Error('temas'), { code: 'shape' });
  return found.themes.map(t => ({ key: t.key, name: t.name }));
}

export async function loadTheme(mcp, key) {
  const t = await call(mcp, 'get_theme_details', { key: String(key), max: 50, max_funds: 20 });
  if (!Array.isArray(t?.linked_companies)) throw Object.assign(new Error('tema'), { code: 'shape' });
  const row = r => ({ id: String(r.contract_id), symbol: r.symbol, name: r.name, about: text(r.description) ? r.description : '' });
  return { name: t.name, description: t.description ?? '', companies: t.linked_companies.map(row), funds: (t.funds ?? []).map(row) };
}

// Mapa de una empresa: competidores navegables y temas.
export async function loadMap(mcp, id) {
  const p = await call(mcp, 'get_company_connections', { contract_id: Number(id), max: 8, link_types: ['company_competitor', 'company_theme'] });
  if (!Array.isArray(p?.groups)) throw Object.assign(new Error('mapa'), { code: 'shape' });
  const links = p.groups.flatMap(g => g?.links ?? []);
  return {
    name: p.name ?? '',
    competitors: links.filter(l => l.link_type === 'company_competitor' && l.contract_id && l.symbol).map(l => ({ id: String(l.contract_id), symbol: l.symbol, name: l.name })),
    themes: links.filter(l => l.link_type === 'company_theme' && l.key).map(l => ({ key: l.key, name: l.name })),
  };
}

const trim = value => {
  const s = JSON.stringify(value ?? null);
  return s.length > 20000 ? `${s.slice(0, 20000)} …recortado` : value;
};

export function createExplorer(mcp, now) {
  const seen = new Map();
  const found = new Map();
  const tool = (name, description, param, execute) => ({
    name, description, inputSchema: { type: 'object', properties: { [param]: { type: 'string' } }, required: [param] }, execute,
  });
  const tools = [
    tool('buscar_instrumento', 'Busca acciones y ETFs de EE. UU. en IBKR por símbolo o nombre. Devuelve id, symbol y name.', 'texto', async ({ texto }) => {
      const rows = ((await call(mcp, 'search_contracts', { query: String(texto) }))?.results ?? [])
        .filter(r => r.country_code === 'US' && r.sections?.some(s => s.security_type === 'STK'))
        .slice(0, 25)
        .map(r => ({ id: String(r.underlying_contract_id), symbol: r.symbol, name: r.description }));
      for (const r of rows) seen.set(r.id, r);
      return rows;
    }),
    tool('ver_precio', 'Precio y rendimiento de hoy en IBKR de un id devuelto por buscar_instrumento. Obligatorio antes de proponer un instrumento nuevo.', 'id', async ({ id }) => {
      const info = seen.get(String(id));
      if (!info) throw new Error('Busca primero ese instrumento con buscar_instrumento.');
      const data = await call(mcp, 'get_price_snapshot', { contract_id: Number(info.id), market_data_names: FIELDS });
      if (!Number.isFinite(data?.last?.price)) throw new Error('Sin precio disponible.');
      found.set(info.symbol, { ...info, price: data.last.price, date: now.toISOString().slice(0, 10) });
      return data;
    }),
    tool('buscar_tema', 'Busca temas de inversión en IBKR con una palabra corta en inglés (nuclear, robot, water). Devuelve temas con su key.', 'texto',
      async ({ texto }) => searchTopics(mcp, texto)),
    tool('empresas_de_tema', 'Empresas y fondos de un tema, con la key de buscar_tema. Para pedir precio usa antes buscar_instrumento con el símbolo.', 'key',
      async ({ key }) => trim(await loadTheme(mcp, key))),
    tool('ver_resultados', 'Último resumen trimestral en IBKR de un id de empresa (estimado contra real y riesgos).', 'id', async ({ id }) => {
      const list = (await call(mcp, 'search_earnings_insights', { contract_ids: [Number(id)], type: 'recap', size: 1, lang: 'es-ES' }))?.insights;
      if (!list?.length) return 'IBKR no tiene resultados para ese instrumento.';
      return trim(parseEarnings(await call(mcp, 'get_earnings_insight', { id: list[0].id, lang: 'es-ES' })));
    }),
    tool('ver_conexiones', 'Competidores, productos y países de una empresa en IBKR, por id.', 'id',
      async ({ id }) => parseConnections(await call(mcp, 'get_company_connections', { contract_id: Number(id), max: 5 })) ?? 'Sin conexiones.'),
    tool('filtrar', `Filtro de IBKR que devuelve nombres ordenados, sin cifras. filtro: ${Object.keys(SCREENS).join(', ')}.`, 'filtro', async ({ filtro }) => {
      if (!Object.hasOwn(SCREENS, filtro)) throw new Error('Ese filtro no existe.');
      const rows = await runScreen(mcp, filtro);
      for (const r of rows) seen.set(r.id, r);
      return rows;
    }),
  ];
  return { tools, found };
}

export function newInstruments(list, found, researched) {
  const known = new Set(researched.map(i => i.symbol));
  const result = [];
  for (const n of Array.isArray(list) ? list : []) {
    const f = found.get(n?.symbol);
    if (!f || known.has(f.symbol) || BLOCKED.test(f.name) || ![n.why, n.risk, n.exit].every(text)) continue;
    known.add(f.symbol);
    result.push({
      id: f.id, symbol: f.symbol, name: f.name, subtype: null, exchange: null, summary: '', fromExplore: true, priceUsd: f.price,
      // Si el nombre no parece un fondo, se trata como acción para que aplique el límite.
      kind: n.kind === 'etf' && LOOKS_ETF.test(f.name) ? 'etf' : 'stock',
      why: n.why, risk: n.risk, exit: n.exit,
      data: [{ label: 'Precio de IBKR (USD)', value: String(f.price), date: f.date, url: null }],
    });
  }
  return result;
}
