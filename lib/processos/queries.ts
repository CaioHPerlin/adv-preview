import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ProcessoRow } from "@/lib/supabase/database";
import { normalizeProcessoInput } from "@/lib/processos/validation";
import type { Processo, ProcessoInput } from "@/lib/processos/types";

function mapProcesso(row: ProcessoRow): Processo {
  return {
    id: row.id,
    nomeCliente: row.nome_cliente,
    telefone: row.telefone ?? "",
    numeroProcesso: row.numero_processo ?? "",
    numeroPasta: row.numero_pasta ?? "",
    observacoes: row.observacoes ?? "",
    criadoEm: row.created_at,
    atualizadoEm: row.updated_at,
  };
}

function toRowInput(input: ProcessoInput) {
  const normalized = normalizeProcessoInput(input);
  return {
    nome_cliente: normalized.nomeCliente,
    telefone: normalized.telefone,
    numero_processo: normalized.numeroProcesso,
    numero_pasta: normalized.numeroPasta,
    observacoes: normalized.observacoes,
  };
}

export async function listProcessos(): Promise<Processo[]> {
  const { data, error } = await getSupabaseBrowserClient()
    .from("processos")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(mapProcesso);
}

export async function createProcesso(input: ProcessoInput): Promise<Processo> {
  const supabase = getSupabaseBrowserClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error("Sessão expirada.");

  const { data, error } = await supabase
    .from("processos")
    .insert({ ...toRowInput(input), user_id: userData.user.id })
    .select("*")
    .single();
  if (error) throw error;
  return mapProcesso(data);
}

export async function updateProcesso(id: string, input: ProcessoInput): Promise<Processo> {
  const { data, error } = await getSupabaseBrowserClient()
    .from("processos")
    .update(toRowInput(input))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapProcesso(data);
}

export async function deleteProcesso(id: string): Promise<void> {
  const { error } = await getSupabaseBrowserClient().from("processos").delete().eq("id", id);
  if (error) throw error;
}
