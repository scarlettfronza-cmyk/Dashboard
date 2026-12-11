import { describe, it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import { rotuloPeriodo, serieDeTendencia, renderizarCard, iniciais } from "./cardResultados";
import { colunasAdicionadas } from "./schemaFaltante";

describe("rotuloPeriodo", () => {
  it("mês inteiro vira nome do mês", () => {
    expect(rotuloPeriodo("2026-11-01", "2026-11-30")).toBe("Novembro 2026");
  });
  it("período quebrado sai com as datas", () => {
    expect(rotuloPeriodo("2026-10-15", "2026-11-14")).toBe("15/10 a 14/11/2026");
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
    const png = await renderizarCard({
      foto: null, handle: "clinicaexemplo", nome: "Dra. Exemplo Silva", especialidade: "Dermatologista", periodo: "Novembro 2026",
      receita: 43050, roas: 14.75, investimento: 2919.01, cpl: 11.87, leads: 246, consultas: 31, vendas: 9, ticket: 1388.71,
      serie: [120, 140, 135, 180, 170, 210, 240, 300],
    }, 540);
    expect(png.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(png.length).toBeGreaterThan(20_000);
    if (process.env.CARD_OUT) writeFileSync(process.env.CARD_OUT, png);
  }, 30_000);
});
