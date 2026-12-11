import { describe, it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import { rotuloPeriodo, serieDeTendencia, renderizarCard, iniciais, nomeBonito, enquadrarFoto } from "./cardResultados";
import { colunasAdicionadas } from "./schemaFaltante";

describe("rotuloPeriodo", () => {
  it("mês inteiro vira nome do mês", () => {
    expect(rotuloPeriodo("2026-11-01", "2026-11-30")).toBe("Novembro 2026");
  });
  it("período quebrado sai com as datas", () => {
    expect(rotuloPeriodo("2026-10-15", "2026-11-14")).toBe("15/10 a 14/11/2026");
  });
});

describe("enquadrarFoto", () => {
  it("foto quadrada: cobre a largura e mantém o topo (cabeça)", () => {
    expect(enquadrarFoto(1000, 1000)).toEqual({ width: 1080, height: 1080, left: 0, top: 0 });
  });
  it("foto deitada: cobre a altura e centra na horizontal", () => {
    expect(enquadrarFoto(1600, 900)).toEqual({ width: 1600, height: 900, left: -260, top: 0 });
  });
  it("foto em pé: cobre a largura, sobra embaixo", () => {
    expect(enquadrarFoto(1080, 1350)).toEqual({ width: 1080, height: 1350, left: 0, top: 0 });
  });
});

describe("nomeBonito", () => {
  it("tira a caixa alta e arruma Dr./Dra.", () => {
    expect(nomeBonito("DR MARIO BONGIOLO ")).toBe("Dr. Mario Bongiolo");
    expect(nomeBonito("dra. anna karoline moura tomazini")).toBe("Dra. Anna Karoline Moura Tomazini");
    expect(nomeBonito("SKIN HAIR - DR JOSE NETO")).toBe("Skin Hair - Dr. Jose Neto");
  });
});

describe("iniciais", () => {
  it("pula o Dr./Dra. e pega duas letras", () => {
    expect(iniciais("Dra. Tatiana Patruni")).toBe("TP");
    expect(iniciais("DR MARIO BONGIOLO")).toBe("MB");
    expect(iniciais("Majestic")).toBe("M");
  });
});

describe("serieDeTendencia", () => {
  it("soma por dia, ordena e agrupa em até n pontos", () => {
    const g = [
      { data: "2026-11-03", gasto: 10 }, { data: "2026-11-01", gasto: 5 }, { data: "2026-11-01", gasto: 5 },
      { data: "2026-11-02", gasto: 20 }, { data: "2026-11-04", gasto: 40 },
    ];
    expect(serieDeTendencia(g, 8)).toEqual([10, 20, 10, 40]);
    expect(serieDeTendencia(g, 2)).toEqual([30, 50]);
  });
});

describe("colunasAdicionadas", () => {
  it("lê os ALTER TABLE ADD das migrações", () => {
    const m = ["ALTER TABLE `clients` ADD `fotoCard` mediumtext;\n--> statement-breakpoint\nALTER TABLE `clients` ADD `especialidade` varchar(120);", "CREATE TABLE `x` (`id` int);"];
    expect(colunasAdicionadas(m).map((c) => `${c.tabela}.${c.coluna}`)).toEqual(["clients.fotoCard", "clients.especialidade"]);
  });
});

describe("renderizarCard", () => {
  it("gera um PNG com as fontes do projeto", async () => {
    const fotoClara = "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#dfe6f0"/><circle cx="640" cy="420" r="200" fill="#c9a98a"/><rect x="340" y="620" width="600" height="730" rx="120" fill="#1d3a7a"/></svg>`).toString("base64");
    const png = await renderizarCard({
      foto: fotoClara, handle: "clinicaexemplo", nome: "Dra. Exemplo Silva", especialidade: "Dermatologista", periodo: "Novembro 2026",
      receita: 43050, roas: 14.75, investimento: 2919.01, cpl: 11.87, leads: 246, consultas: 31, vendas: 9, ticket: 1388.71,
      serie: [120, 140, 135, 180, 170, 210, 240, 300],
    }, 540);
    expect(png.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(png.length).toBeGreaterThan(20_000);
    if (process.env.CARD_OUT) writeFileSync(process.env.CARD_OUT, png);
  }, 30_000);
});
