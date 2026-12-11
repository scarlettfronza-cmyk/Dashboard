/**
 * Card de resultados: foto e especialidade do profissional (página do
 * cliente) e a prévia da imagem do mês. A foto é reduzida no navegador
 * antes de subir, para caber no banco sem pesar.
 */
import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const C = {
  campo: "oklch(0.13 0.012 255)", borda: "oklch(0.26 0.012 255)", texto: "#fff",
  suave: "oklch(0.70 0.010 240)", fraco: "oklch(0.50 0.010 240)", marca: "#e63946", ok: "oklch(0.72 0.17 150)",
};

/** Redimensiona para no máximo 1080×1350 e devolve JPEG em data URL. */
export function reduzirFoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const escala = Math.min(1, 1080 / img.width, 1350 / img.height);
      const w = Math.round(img.width * escala), h = Math.round(img.height * escala);
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("Sem canvas")); return; }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Não consegui ler a imagem")); };
    img.src = url;
  });
}

export function CardResultadosConfig({ token, clientId }: { token: string; clientId: number }) {
  const cfg = trpc.managers.getCardConfigAsManager.useQuery({ token, clientId }, { staleTime: 60_000 });
  const [especialidade, setEspecialidade] = useState<string | null>(null);
  const [fotoNova, setFotoNova] = useState<string | null>(null);
  const [mostrarPrevia, setMostrarPrevia] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const salvar = trpc.managers.salvarCardConfigAsManager.useMutation({
    onSuccess: () => { toast.success("Card atualizado."); setFotoNova(null); setEspecialidade(null); cfg.refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const hoje = new Date();
  const from = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-01`;
  const to = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
  const previa = trpc.whatsapp.previewCardAsManager.useQuery(
    { managerToken: token, clientId, from, to },
    { enabled: mostrarPrevia, staleTime: 60_000, refetchOnWindowFocus: false },
  );

  const foto = fotoNova ?? cfg.data?.foto ?? null;
  const esp = especialidade ?? cfg.data?.especialidade ?? "";
  const mudou = fotoNova !== null || (especialidade !== null && especialidade !== (cfg.data?.especialidade ?? ""));

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm" style={{ color: C.fraco }}>
        Imagem vertical com a foto do profissional e os números do mês, para mandar no grupo do WhatsApp. Foto de rosto e ombros, fundo limpo, de preferência vertical.
      </p>
      <div className="flex gap-4 flex-wrap items-start">
        <div className="w-28 h-36 rounded-lg overflow-hidden flex items-center justify-center text-xs" style={{ background: C.campo, border: `1px solid ${C.borda}`, color: C.fraco }}>
          {foto ? <img src={foto} alt="Foto do profissional" className="w-full h-full object-cover object-top" /> : "sem foto"}
        </div>
        <div className="flex-1 min-w-[220px] flex flex-col gap-2">
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return;
              try { setFotoNova(await reduzirFoto(f)); } catch (err) { toast.error(err instanceof Error ? err.message : "Falha ao ler a foto"); }
              e.target.value = "";
            }} />
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => inputRef.current?.click()} className="text-xs font-semibold px-3 py-2 rounded-md" style={{ background: "oklch(0.60 0.18 240)", color: "#fff" }}>
              {foto ? "Trocar foto" : "Subir foto"}
            </button>
            {foto && (
              <button onClick={() => salvar.mutate({ token, clientId, foto: null })} className="text-xs px-3 py-2 rounded-md" style={{ color: C.marca, border: `1px solid ${C.borda}` }}>Remover foto</button>
            )}
          </div>
          <label className="text-xs flex flex-col gap-1" style={{ color: C.suave }}>
            Especialidade (aparece abaixo do nome)
            <input value={esp} onChange={(e) => setEspecialidade(e.target.value)} placeholder="Ex.: Cirurgião plástico" maxLength={120}
              className="px-3 py-2 rounded-md text-sm outline-none" style={{ background: C.campo, border: `1px solid ${C.borda}`, color: C.texto }} />
          </label>
          <div className="flex gap-2 flex-wrap">
            <button disabled={!mudou || salvar.isPending}
              onClick={() => salvar.mutate({ token, clientId, foto: fotoNova ?? undefined, especialidade: especialidade ?? undefined })}
              className="text-xs font-semibold px-4 py-2 rounded-md text-white disabled:opacity-40" style={{ background: C.marca }}>
              {salvar.isPending ? "Salvando..." : "Salvar"}
            </button>
            <button onClick={() => { setMostrarPrevia(true); previa.refetch(); }} className="text-xs font-semibold px-3 py-2 rounded-md" style={{ color: C.suave, border: `1px solid ${C.borda}` }}>
              Ver prévia do card deste mês
            </button>
          </div>
        </div>
      </div>
      {mostrarPrevia && (
        <div className="flex flex-col gap-2">
          {previa.isLoading && <p className="text-xs" style={{ color: C.suave }}>Gerando a imagem…</p>}
          {previa.error && <p className="text-xs" style={{ color: C.marca }}>{previa.error.message}</p>}
          {previa.data?.avisos.map((a) => <p key={a} className="text-xs m-0" style={{ color: "#eda100" }}>{a}</p>)}
          {previa.data && <img src={previa.data.imagem} alt="Prévia do card" className="rounded-xl max-w-[360px] w-full" style={{ border: `1px solid ${C.borda}` }} />}
        </div>
      )}
    </div>
  );
}

/** Em Configurações: manda o card do período para todos os grupos. */
export function CardParaTodos({ managerToken }: { managerToken: string }) {
  const hoje = new Date();
  const opcoes = [0, 1, 2].map((off) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - off, 1);
    const fim = off === 0 ? hoje : new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    return { rotulo: d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), from: iso(d), to: iso(fim) };
  });
  const [escolha, setEscolha] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [resultados, setResultados] = useState<Array<{ id: number; nome: string; ok: boolean; motivo?: string }> | null>(null);
  const enviar = trpc.whatsapp.sendCardParaTodosAsManager.useMutation({
    onSuccess: (r) => { setResultados(r.resultados); setConfirmando(false); toast.success(`${r.enviados} card(s) enviado(s).`); },
    onError: (e) => { toast.error(e.message); setConfirmando(false); },
  });

  return (
    <section className="rounded-xl p-4 mb-5" style={{ background: "oklch(0.16 0.012 255)", border: `1px solid ${C.borda}` }}>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-base">🖼️</span>
          <h2 className="text-sm font-semibold" style={{ color: C.texto }}>Card de resultados para todos os grupos</h2>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={escolha} onChange={(e) => { setEscolha(Number(e.target.value)); setConfirmando(false); }}
            className="text-xs px-2 py-1.5 rounded-md outline-none" style={{ background: C.campo, border: `1px solid ${C.borda}`, color: C.suave }}>
            {opcoes.map((o, i) => <option key={i} value={i}>{o.rotulo}</option>)}
          </select>
          {!confirmando ? (
            <button onClick={() => setConfirmando(true)} className="text-xs font-semibold px-3 py-1.5 rounded-md" style={{ background: C.marca, color: "#fff" }}>Enviar para todos</button>
          ) : (
            <>
              <button disabled={enviar.isPending} onClick={() => enviar.mutate({ managerToken, from: opcoes[escolha].from, to: opcoes[escolha].to, origin: window.location.origin })}
                className="text-xs font-semibold px-3 py-1.5 rounded-md disabled:opacity-50" style={{ background: "#25D366", color: "#062b16" }}>
                {enviar.isPending ? "Enviando, um por vez…" : `Confirmar: mandar ${opcoes[escolha].rotulo} em todos os grupos`}
              </button>
              <button onClick={() => setConfirmando(false)} className="text-xs px-2" style={{ color: C.fraco }}>cancelar</button>
            </>
          )}
        </div>
      </div>
      <p className="text-xs mt-1" style={{ color: C.fraco }}>
        Gera a imagem de cada cliente com os números do período e manda no grupo dele. Quem não tem grupo configurado fica de fora. Leva alguns segundos por cliente.
      </p>
      {resultados && (
        <ul className="mt-3 text-xs grid gap-1 m-0 p-0 list-none">
          {resultados.map((r) => (
            <li key={r.id} style={{ color: r.ok ? C.ok : C.marca }}>{r.ok ? "✓" : "✗"} {r.nome}{r.motivo ? <span style={{ color: C.fraco }}> · {r.motivo}</span> : null}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
