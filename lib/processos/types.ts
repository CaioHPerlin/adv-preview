export interface Processo {
  id: string;
  nomeCliente: string;
  telefone: string;
  numeroProcesso: string;
  numeroPasta: string;
  observacoes: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ProcessoInput {
  nomeCliente: string;
  telefone: string;
  numeroProcesso: string;
  numeroPasta: string;
  observacoes: string;
}
