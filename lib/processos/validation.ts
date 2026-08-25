import type { ProcessoInput } from "@/lib/processos/types";

export type ProcessoValidationErrors = Partial<Record<keyof ProcessoInput, string>>;

export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function validateProcessoInput(input: ProcessoInput): ProcessoValidationErrors {
  const errors: ProcessoValidationErrors = {};
  if (!input.nomeCliente.trim()) errors.nomeCliente = "Nome do cliente é obrigatório.";
  if (!input.telefone.trim()) errors.telefone = "Telefone é obrigatório.";
  if (!input.numeroProcesso.trim()) errors.numeroProcesso = "Número do processo é obrigatório.";
  if (!input.numeroPasta.trim()) errors.numeroPasta = "Número da pasta é obrigatório.";
  return errors;
}

export function normalizeProcessoInput(input: ProcessoInput): ProcessoInput {
  return {
    nomeCliente: input.nomeCliente.trim(),
    telefone: normalizePhone(input.telefone),
    numeroProcesso: input.numeroProcesso.trim(),
    numeroPasta: input.numeroPasta.trim(),
    observacoes: input.observacoes.trim(),
  };
}
