'use client';

import { CaseCards } from '@/components/case-cards';
import { CaseFormDialog } from '@/components/case-form-dialog';
import { CaseTable } from '@/components/case-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Case } from '@/lib/types';
import {
  LayoutGrid,
  LogOut,
  Plus,
  Scale,
  Search,
  Table as TableIcon,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

type ViewMode = 'table' | 'cards';

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [cases, setCases] = useState<Case[]>([]);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [loading, setLoading] = useState(true);

  const fetchCases = useCallback(async () => {
    try {
      const res = await fetch('/api/cases');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setCases(data);
    } catch {
      toast.error('Erro ao carregar processos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const filtered = useMemo(() => {
    if (!search.trim()) return cases;
    const term = search.toLowerCase();
    return cases.filter(
      (c) =>
        c.clientName.toLowerCase().includes(term) ||
        c.phone.includes(term) ||
        c.processNumber.toLowerCase().includes(term) ||
        c.folderNumber.toLowerCase().includes(term) ||
        c.notes.toLowerCase().includes(term),
    );
  }, [cases, search]);

  function handleCreate() {
    setEditingCase(null);
    setDialogOpen(true);
  }

  function handleEdit(legalCase: Case) {
    setEditingCase(legalCase);
    setDialogOpen(true);
  }

  async function handleSave(
    data: Omit<Case, 'id' | 'createdAt' | 'updatedAt'>,
  ) {
    try {
      if (editingCase) {
        const res = await fetch(`/api/cases/${editingCase.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error();
        const updated = await res.json();
        setCases((prev) =>
          prev.map((c) => (c.id === editingCase.id ? updated : c)),
        );
        toast.success('Processo atualizado com sucesso.');
      } else {
        const res = await fetch('/api/cases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error();
        const created = await res.json();
        setCases((prev) => [created, ...prev]);
        toast.success('Processo cadastrado com sucesso.');
      }
    } catch {
      toast.error('Erro ao salvar processo.');
    }
    setEditingCase(null);
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/cases/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setCases((prev) => prev.filter((c) => c.id !== id));
      toast.success('Processo excluído.');
    } catch {
      toast.error('Erro ao excluir processo.');
    }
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
              sistema genérico de processos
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
              {cases.length}{' '}
              {cases.length === 1
                ? 'processo cadastrado'
                : 'processos cadastrados'}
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
                variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setViewMode('cards')}
                aria-label="Visualização em cards"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setViewMode('table')}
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
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <p className="text-sm text-muted-foreground">Carregando...</p>
          </div>
        ) : viewMode === 'table' ? (
          <CaseTable
            cases={filtered}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : (
          <CaseCards
            cases={filtered}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Search feedback */}
        {search && filtered.length === 0 && cases.length > 0 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              Nenhum resultado para "{search}".
            </p>
            <Button
              variant="link"
              size="sm"
              onClick={() => setSearch('')}
              className="mt-1"
            >
              Limpar busca
            </Button>
          </div>
        )}
      </main>

      {/* Form Dialog */}
      <CaseFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        legalCase={editingCase}
        onSave={handleSave}
      />
    </div>
  );
}
