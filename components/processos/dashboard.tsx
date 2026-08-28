"use client";

import { ProcessosCards } from "@/components/processos/cards";
import { ProcessoFormDialog } from "@/components/processos/form-dialog";
import { ProcessosTable } from "@/components/processos/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createProcesso,
  deleteProcesso,
  listProcessos,
  updateProcesso,
} from "@/lib/processos/queries";
import type { Processo, ProcessoInput } from "@/lib/processos/types";
import { signOut } from "@/lib/supabase/auth";
import {
  LayoutGrid,
  LogOut,
  Plus,
  Scale,
  Search,
  Table as TableIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type ViewMode = "table" | "cards";

export function Dashboard() {
  const [processos, setProcessos] = useState<Processo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProcesso, setEditingProcesso] = useState<Processo | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("cards");

  useEffect(() => {
    let active = true;
    listProcessos()
      .then((items) => active && setProcessos(items))
      .catch(
        () => active && toast.error("Não foi possível carregar os processos."),
      )
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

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

  async function handleSave(data: ProcessoInput) {
    try {
      if (editingProcesso) {
        const updated = await updateProcesso(editingProcesso.id, data);
        setProcessos((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        toast.success("Processo atualizado com sucesso.");
      } else {
        const created = await createProcesso(data);
        setProcessos((prev) => [created, ...prev]);
        toast.success("Processo cadastrado com sucesso.");
      }
      setEditingProcesso(null);
    } catch {
      toast.error("Não foi possível salvar o processo.");
      throw new Error("Não foi possível salvar o processo.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProcesso(id);
      setProcessos((prev) => prev.filter((item) => item.id !== id));
      toast.success("Processo excluído.");
    } catch {
      toast.error("Não foi possível excluir o processo.");
    }
  }

  async function handleLogout() {
    const { error } = await signOut();
    if (error) toast.error("Não foi possível encerrar a sessão.");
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
              Alexandre Lobo
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleLogout()}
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
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Carregando processos...
          </div>
        ) : viewMode === "table" ? (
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
              Nenhum resultado para &quot;{search}&quot;.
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
        key={`${editingProcesso?.id ?? "new"}-${dialogOpen}`}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        processo={editingProcesso}
        onSave={handleSave}
      />
    </div>
  );
}
