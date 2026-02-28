"use client";

import { ProcessoFormDialog } from "@/components/processo-form-dialog";
import { ProcessosCards } from "@/components/processos-cards";
import { ProcessosTable } from "@/components/processos-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockProcessos } from "@/lib/mock-data";
import type { Processo } from "@/lib/types";
import {
  LayoutGrid,
  LogOut,
  Plus,
  Scale,
  Search,
  Table as TableIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type ViewMode = "table" | "cards";

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [processos, setProcessos] = useState<Processo[]>(mockProcessos);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProcesso, setEditingProcesso] = useState<Processo | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("cards");

  const filtered = useMemo(() => {
    if (!search.trim()) return processos;
    const term = search.toLowerCase();
    return processos.filter(
      (p) =>
        p.nomeCliente.toLowerCase().includes(term) ||
        p.telefone.includes(term) ||
        p.numeroProcesso.toLowerCase().includes(term) ||
        p.numeroPasta.toLowerCase().includes(term) ||
        p.observacoes.toLowerCase().includes(term),
    );
  }, [processos, search]);

  function handleCreate() {
    setEditingProcesso(null);
    setDialogOpen(true);
  }

  function handleEdit(processo: Processo) {
    setEditingProcesso(processo);
    setDialogOpen(true);
  }

  function handleSave(
    data: Omit<Processo, "id" | "criadoEm" | "atualizadoEm">,
  ) {
    const now = new Date().toISOString();
    if (editingProcesso) {
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === editingProcesso.id
            ? { ...p, ...data, atualizadoEm: now }
            : p,
        ),
      );
      toast.success("Processo atualizado com sucesso.");
    } else {
      const newProcesso: Processo = {
        ...data,
        id: crypto.randomUUID(),
        criadoEm: now,
        atualizadoEm: now,
      };
      setProcessos((prev) => [newProcesso, ...prev]);
      toast.success("Processo cadastrado com sucesso.");
    }
    setEditingProcesso(null);
  }

  function handleDelete(id: string) {
    setProcessos((prev) => prev.filter((p) => p.id !== id));
    toast.success("Processo excluído.");
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Scale className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground tracking-tight">
              Perlin Adv
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-muted-foreground"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline ml-1.5">Sair</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight">
              Processos
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {processos.length}{" "}
              {processos.length === 1
                ? "processo cadastrado"
                : "processos cadastrados"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar processos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="hidden sm:flex items-center rounded-md border bg-muted/30 p-0.5">
              <Button
                variant={viewMode === "cards" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => setViewMode("cards")}
                aria-label="Visualização em cards"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "table" ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => setViewMode("table")}
                aria-label="Visualização em tabela"
              >
                <TableIcon className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Novo Processo</span>
              <span className="sm:hidden">Novo</span>
            </Button>
          </div>
        </div>

        {/* Content */}
        {viewMode === "table" ? (
          <ProcessosTable
            processos={filtered}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : (
          <ProcessosCards
            processos={filtered}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Search feedback */}
        {search && filtered.length === 0 && processos.length > 0 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              Nenhum resultado para "{search}".
            </p>
            <Button
              variant="link"
              size="sm"
              onClick={() => setSearch("")}
              className="mt-1"
            >
              Limpar busca
            </Button>
          </div>
        )}
      </main>

      {/* Form Dialog */}
      <ProcessoFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        processo={editingProcesso}
        onSave={handleSave}
      />
    </div>
  );
}
