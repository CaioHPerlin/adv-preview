export type ProcessoRow = {
  id: string;
  nome_cliente: string;
  telefone: string | null;
  numero_processo: string | null;
  numero_pasta: string | null;
  observacoes: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      processos: {
        Row: ProcessoRow;
        Insert: {
          id?: string;
          nome_cliente: string;
          telefone?: string | null;
          numero_processo?: string | null;
          numero_pasta?: string | null;
          observacoes?: string | null;
          user_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nome_cliente?: string;
          telefone?: string | null;
          numero_processo?: string | null;
          numero_pasta?: string | null;
          observacoes?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
