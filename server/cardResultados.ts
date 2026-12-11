/**
 * Card de resultados: a imagem vertical (formato de story) com a foto do
 * profissional e os números do mês, para mandar no grupo do WhatsApp.
 *
 * Renderizada sem navegador: satori transforma uma árvore de elementos
 * em SVG com layout flex, e resvg rasteriza para PNG. As fontes vêm dos
 * pacotes @fontsource instalados junto com o projeto.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import imageSize from "image-size";
import { getDb, getClientById, getIntegration } from "./db";
import { integrations } from "../drizzle/schema";
import { and, eq } from "drizzle-orm";
import { fetchDailySpend } from "./metaApi";
import { getSystemSetting } from "./_core/systemRouter";
import { resolverToken, CHAVE_TOKEN_AGENCIA } from "./metaTokenResolver";

const require = createRequire(import.meta.url);
const fonte = (pacote: string, arquivo: string) => readFileSync(require.resolve(`@fontsource/${pacote}/files/${arquivo}`));

let fontesCache: Array<{ name: string; data: Buffer; weight: 400 | 500 | 600 | 700; style: "normal" | "italic" }> | null = null;
function fontes() {
  fontesCache ??= [
    { name: "Playfair", data: fonte("playfair-display", "playfair-display-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Playfair", data: fonte("playfair-display", "playfair-display-latin-700-normal.woff"), weight: 700, style: "normal" },
    { name: "Playfair", data: fonte("playfair-display", "playfair-display-latin-700-italic.woff"), weight: 700, style: "italic" },
    { name: "Montserrat", data: fonte("montserrat", "montserrat-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Montserrat", data: fonte("montserrat", "montserrat-latin-500-normal.woff"), weight: 500, style: "normal" },
    { name: "Montserrat", data: fonte("montserrat", "montserrat-latin-600-normal.woff"), weight: 600, style: "normal" },
    { name: "Montserrat", data: fonte("montserrat", "montserrat-latin-700-normal.woff"), weight: 700, style: "normal" },
  ];
  return fontesCache;
}

export type DadosCard = {
  foto: string | null;          // data URL
  handle: string | null;        // @instagram
  nome: string;
  especialidade: string | null;
  periodo: string;              // "Novembro 2026"
  receita: number;
  roas: number;
  investimento: number;
  cpl: number;
  leads: number;
  consultas: number;
  vendas: number;
  ticket: number;
  serie: number[];              // tendência (gasto por semana, por exemplo)
};

// Elemento no formato que o satori entende. Todo div é flex: o satori exige
// isso em qualquer nó com mais de um filho.
type No = { type: string; props: Record<string, unknown> };
function h(type: string, props: Record<string, unknown> | null, ...children: unknown[]): No {
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false);
  const estilo = (props?.style ?? {}) as Record<string, unknown>;
  const style = type === "div" ? { display: "flex", ...estilo } : estilo;
  return { type, props: { ...(props ?? {}), style, children: kids.length === 1 ? kids[0] : kids } };
}

const AZUL = "#4f8df7", AZUL2 = "#7fb0ff", BORDA = "rgba(96,140,230,0.35)", CARD = "rgba(10,22,52,0.75)", TXT = "#eef2ff", MUTED = "rgba(190,205,240,0.75)";
const dec = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf = (v: number) => Math.round(v).toLocaleString("pt-BR");

function tile(titulo: string, sub: string, valor: string, prefixo?: string, ultimo = false) {
  return h("div", { style: { flexDirection: "column", flex: 1, padding: "26px 28px", borderRight: ultimo ? "none" : `1px solid ${BORDA}`, minWidth: 0 } },
    h("div", { style: { alignItems: "center", gap: 10 } },
      h("div", { style: { width: 10, height: 10, borderRadius: 3, background: AZUL } }),
      h("div", { style: { flexDirection: "column" } },
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 700, fontSize: 20, color: TXT } }, titulo),
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 400, fontSize: 15, color: MUTED } }, sub))),
    h("div", { style: { alignItems: "baseline", gap: 6, marginTop: 26 } },
      prefixo ? h("div", { style: { fontFamily: "Montserrat", fontWeight: 500, fontSize: 18, color: MUTED } }, prefixo) : null,
      h("div", { style: { fontFamily: "Playfair", fontWeight: 700, fontSize: 42, color: TXT, letterSpacing: -1 } }, valor)));
}

function sparkline(pontos: number[], w: number, hh: number): string {
  const p = pontos.length >= 2 ? pontos : [0, 0];
  const max = Math.max(...p, 1), min = Math.min(...p, 0);
  const xs = p.map((_, i) => (i / (p.length - 1)) * w);
  const ys = p.map((v) => hh - 10 - ((v - min) / (max - min || 1)) * (hh - 20));
  const d = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const area = `${d} L${w},${hh} L0,${hh} Z`;
  const circ = xs.map((x, i) => `<circle cx="${x.toFixed(1)}" cy="${ys[i].toFixed(1)}" r="${i === xs.length - 1 ? 9 : 5}" fill="${i === xs.length - 1 ? "#fff" : AZUL}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${AZUL}" stop-opacity="0.35"/><stop offset="1" stop-color="${AZUL}" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#g)"/><path d="${d}" fill="none" stroke="${AZUL}" stroke-width="4" stroke-linejoin="round"/>${circ}</svg>`;
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

/** Fundo para quem ainda não subiu foto: só o gradiente; as iniciais vão por cima, pelo layout. */
function semFoto(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="900"><defs><radialGradient id="r" cx="50%" cy="35%" r="60%"><stop offset="0" stop-color="#1b3570"/><stop offset="1" stop-color="#071126"/></radialGradient></defs><rect width="1080" height="900" fill="url(#r)"/></svg>`;
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

/** "DR MARIO BONGIOLO" → "Dr. Mario Bongiolo"; preposições ficam minúsculas. */
export function nomeBonito(nome: string): string {
  const minusculas = new Set(["de", "da", "do", "das", "dos", "e"]);
  return nome.trim().split(/\s+/).map((p, i) => {
    const baixa = p.toLowerCase().replace(/\.$/, "");
    if (baixa === "dr") return "Dr.";
    if (baixa === "dra") return "Dra.";
    if (i > 0 && minusculas.has(baixa)) return baixa;
    return baixa.charAt(0).toUpperCase() + baixa.slice(1);
  }).join(" ");
}

export function iniciais(nome: string): string {
  return nome.replace(/^(dra?\.?|doutora?)\s+/i, "").trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

/**
 * Enquadra a foto na área do topo (W×AREA) cobrindo tudo, alinhada pelo
 * topo e centrada na horizontal. O satori não respeita object-position,
 * então a conta é feita aqui a partir do tamanho real da imagem.
 */
export function enquadrarFoto(largura: number, altura: number, W = 1080, AREA = 900): { width: number; height: number; left: number; top: number } {
  if (!largura || !altura) return { width: W, height: AREA, left: 0, top: 0 };
  const escala = Math.max(W / largura, AREA / altura);
  const width = Math.round(largura * escala), height = Math.round(altura * escala);
  return { width, height, left: Math.round((W - width) / 2), top: 0 };
}

function tamanhoDaFoto(dataUrl: string): { largura: number; altura: number } | null {
  try {
    const b64 = dataUrl.replace(/^data:[^;]+;base64,/, "");
    const dim = imageSize(Buffer.from(b64, "base64"));
    return dim.width && dim.height ? { largura: dim.width, altura: dim.height } : null;
  } catch { return null; }
}

export async function renderizarCard(d: DadosCard, larguraSaida = 1080): Promise<Buffer> {
  const W = 1080, H = 1920;
  const dim = d.foto ? tamanhoDaFoto(d.foto) : null;
  const quadro = enquadrarFoto(dim?.largura ?? 0, dim?.altura ?? 0, W, 900);
  const tree = h("div", { style: { width: W, height: H, flexDirection: "column", background: "linear-gradient(180deg,#071126 0%,#071126 47%,#0a1a3e 62%,#050b1c 100%)", color: TXT, position: "relative" } },
    // Recorte da área da foto: o que passar de 900px de altura fica escondido.
    h("div", { style: { position: "absolute", top: 0, left: 0, width: W, height: 900, overflow: "hidden" } },
      h("img", { src: d.foto ?? semFoto(), width: quadro.width, height: quadro.height, style: { position: "absolute", top: quadro.top, left: quadro.left, width: quadro.width, height: quadro.height } })),
    d.foto ? null : h("div", { style: { position: "absolute", top: 230, left: 350, width: 380, height: 380, borderRadius: 190, border: "3px solid rgba(127,176,255,0.5)", background: "rgba(79,141,247,0.18)", alignItems: "center", justifyContent: "center", fontFamily: "Playfair", fontWeight: 700, fontSize: 150, color: TXT } }, iniciais(d.nome)),
    h("div", { style: { position: "absolute", top: 500, left: 0, width: W, height: 400, background: "linear-gradient(180deg, rgba(7,17,38,0) 0%, rgba(7,17,38,0.92) 70%, #071126 100%)" } }),
    // Escurece o canto do nome: a foto pode ser clara justamente ali.
    h("div", { style: { position: "absolute", top: 0, left: 0, width: W, height: 420, background: "linear-gradient(180deg, rgba(7,17,38,0.70) 0%, rgba(7,17,38,0.35) 55%, rgba(7,17,38,0) 100%)" } }),
    h("div", { style: { position: "absolute", top: 0, right: 0, width: 620, height: 420, background: "linear-gradient(90deg, rgba(7,17,38,0) 0%, rgba(7,17,38,0.55) 45%, rgba(7,17,38,0.75) 100%)" } }),
    h("div", { style: { position: "absolute", top: 100, right: 70, flexDirection: "column", alignItems: "flex-end", textShadow: "0 2px 18px rgba(0,0,0,0.85)" } },
      d.handle ? h("div", { style: { fontFamily: "Montserrat", fontWeight: 600, fontSize: 22, color: TXT, letterSpacing: 1 } }, `@${d.handle}`) : null,
      h("div", { style: { flexDirection: "column", alignItems: "flex-start", borderLeft: `3px solid ${AZUL}`, paddingLeft: 22, marginTop: 24 } },
        h("div", { style: { fontFamily: "Playfair", fontWeight: 700, fontSize: 44, lineHeight: 1.05, color: TXT, maxWidth: 440 } }, nomeBonito(d.nome)),
        d.especialidade ? h("div", { style: { fontFamily: "Montserrat", fontWeight: 500, fontSize: 18, color: MUTED, letterSpacing: 3, marginTop: 10 } }, d.especialidade.toUpperCase()) : null)),
    h("div", { style: { position: "absolute", top: 905, left: 0, width: W, flexDirection: "column", alignItems: "center" } },
      h("div", { style: { alignItems: "center", gap: 18 } },
        h("div", { style: { width: 60, height: 1, background: BORDA } }),
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 500, fontSize: 20, letterSpacing: 8, color: MUTED } }, d.periodo.toUpperCase()),
        h("div", { style: { width: 60, height: 1, background: BORDA } })),
      h("div", { style: { alignItems: "baseline", gap: 18, marginTop: 14 } },
        h("div", { style: { fontFamily: "Playfair", fontWeight: 400, fontSize: 84, color: TXT, letterSpacing: -2 } }, "Relatório de"),
        h("div", { style: { fontFamily: "Playfair", fontWeight: 700, fontStyle: "italic", fontSize: 84, color: AZUL2, letterSpacing: -2 } }, "Resultados"))),
    h("div", { style: { position: "absolute", top: 1070, left: 90, width: W - 180, borderRadius: 24, border: `2px solid ${BORDA}`, background: CARD } },
      h("div", { style: { flex: 1.55, flexDirection: "column", padding: "40px 44px", borderRight: `1px solid ${BORDA}` } },
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 700, fontSize: 19, letterSpacing: 4, color: MUTED } }, "VALOR TOTAL DE VENDA"),
        h("div", { style: { alignItems: "baseline", gap: 10, marginTop: 14 } },
          h("div", { style: { fontFamily: "Montserrat", fontWeight: 500, fontSize: 30, color: MUTED } }, "R$"),
          h("div", { style: { fontFamily: "Playfair", fontWeight: 700, fontSize: d.receita >= 1_000_000 ? 60 : 72, color: TXT, letterSpacing: -2 } }, dec(d.receita))),
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 400, fontSize: 16, color: MUTED, marginTop: 6 } }, "consultas + procedimentos")),
      h("div", { style: { flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "30px 24px" } },
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 700, fontSize: 18, letterSpacing: 4, color: MUTED } }, "ROAS"),
        h("div", { style: { alignItems: "baseline", marginTop: 12, padding: "10px 26px", borderRadius: 16, border: `2px solid ${AZUL}`, boxShadow: "0 0 40px rgba(79,141,247,0.35)" } },
          h("div", { style: { fontFamily: "Playfair", fontWeight: 700, fontSize: 64, color: TXT, letterSpacing: -2 } }, d.roas.toFixed(2).replace(".", ",")),
          h("div", { style: { fontFamily: "Playfair", fontWeight: 700, fontSize: 32, color: AZUL2 } }, "x")),
        h("div", { style: { fontFamily: "Montserrat", fontWeight: 400, fontSize: 15, color: MUTED, marginTop: 10 } }, "Retorno sobre o Investimento"))),
    h("div", { style: { position: "absolute", top: 1350, left: 90, width: W - 180, flexDirection: "column", borderRadius: 24, border: `2px solid ${BORDA}`, background: CARD, overflow: "hidden" } },
      h("div", { style: { borderBottom: `1px solid ${BORDA}` } },
        tile("Investimento", "em tráfego pago", dec(d.investimento), "R$"),
        tile("CPL", "custo por lead", dec(d.cpl), "R$"),
        tile("Leads", "mensagens + formulários", nf(d.leads), undefined, true)),
      h("div", {},
        tile("Agendamentos", "consultas no mês", nf(d.consultas)),
        tile("Procedimentos", "fechados no mês", nf(d.vendas)),
        tile("Ticket Médio", "por paciente", dec(d.ticket), "R$", true))),
    h("img", { src: sparkline(d.serie, W - 180, 120), width: W - 180, height: 120, style: { position: "absolute", top: 1700, left: 90 } }),
    h("div", { style: { position: "absolute", top: 1845, left: 90, width: W - 180, justifyContent: "space-between", fontFamily: "Montserrat", fontWeight: 500, fontSize: 17, letterSpacing: 4, color: MUTED } },
      h("div", {}, "TRÁFEGO PAGO · META ADS"), h("div", {}, "DIGITAL ESCARLATE")));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const svg = await satori(tree as any, { width: W, height: H, fonts: fontes() });
  return new Resvg(svg, { fitTo: { mode: "width", value: larguraSaida } }).render().asPng();
}

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function rotuloPeriodo(from: string, to: string): string {
  const [fa, fm] = from.split("-").map(Number);
  const [ta, tm] = to.split("-").map(Number);
  if (fa === ta && fm === tm) return `${MESES[fm - 1]} ${fa}`;
  const f = from.split("-"), t = to.split("-");
  return `${f[2]}/${f[1]} a ${t[2]}/${t[1]}/${ta}`;
}

/** Agrupa o gasto diário em até `n` pontos para a linha de tendência. */
export function serieDeTendencia(gastos: Array<{ data: string; gasto: number }>, n = 8): number[] {
  const porDia = new Map<string, number>();
  for (const g of gastos) porDia.set(g.data, (porDia.get(g.data) ?? 0) + g.gasto);
  const dias = Array.from(porDia.entries()).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, v]) => v);
  if (dias.length <= n) return dias;
  const tam = dias.length / n;
  return Array.from({ length: n }, (_, i) => dias.slice(Math.floor(i * tam), Math.floor((i + 1) * tam)).reduce((s, v) => s + v, 0));
}

/** Junta cliente, KPIs do período e tendência no formato do card. */
export async function dadosDoCard(clientId: number, from: string, to: string): Promise<{ dados: DadosCard; avisos: string[] }> {
  const cliente = await getClientById(clientId);
  if (!cliente) throw new Error("Cliente não encontrado");
  const db = await getDb();
  const { fetchClientKpis } = await import("./routers");
  const k = await fetchClientKpis(clientId, from, to, cliente.salesChannelFilter ?? null);

  let handle: string | null = null;
  if (db) {
    const ig = await db.select({ u: integrations.metaIgUsername }).from(integrations)
      .where(and(eq(integrations.clientId, clientId), eq(integrations.provider, "instagram_oauth"))).limit(1);
    handle = ig[0]?.u ?? (await getIntegration(clientId, "meta_token"))?.metaIgUsername ?? null;
  }

  let serie: number[] = [];
  try {
    const [tokenAgencia, integ] = await Promise.all([getSystemSetting(CHAVE_TOKEN_AGENCIA), getIntegration(clientId, "meta_token")]);
    const { token, adAccountId } = resolverToken(tokenAgencia, integ);
    if (token && adAccountId) serie = serieDeTendencia(await fetchDailySpend(token, adAccountId.split(",")[0].trim(), from, to));
  } catch { /* sem tendência o card sai do mesmo jeito */ }

  const avisos: string[] = [];
  if (!cliente.fotoCard) avisos.push("Sem foto: o card sai com as iniciais no lugar. Suba a foto nas configurações do cliente.");
  if (!cliente.especialidade) avisos.push("Sem especialidade: a linha abaixo do nome fica vazia.");
  if (!k.mediaDataAvailable) avisos.push("Sem dados de mídia do Meta neste período.");

  const receita = k.receitaTotal ?? 0;
  return {
    avisos,
    dados: {
      foto: cliente.fotoCard ?? null, handle, nome: cliente.name, especialidade: cliente.especialidade ?? null,
      periodo: rotuloPeriodo(from, to),
      receita, roas: k.roas ?? 0, investimento: k.investimento ?? 0, cpl: k.custoPorLead ?? 0, leads: k.leads ?? 0,
      consultas: k.consultas ?? 0, vendas: k.vendas ?? 0, ticket: k.ticketMedio ?? 0, serie,
    },
  };
}
