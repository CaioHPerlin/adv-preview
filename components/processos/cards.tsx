"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Processo } from "@/lib/processos/types";
import {
  FileText,
  FolderOpen,
  Hash,
  Pencil,
  Phone,
  Trash2,
} from "lucide-react";

interface ProcessosCardsProps {
  processos: Processo[];
  onEdit: (processo: Processo) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ProcessosCards({
  processos,
  onEdit,
  onDelete,
}: ProcessosCardsProps) {
  if (processos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-card py-16 px-4">
        <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
        <p className="text-sm font-medium text-foreground">
          Nenhum processo cadastrado
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Clique em &quot;Novo Processo&quot; para começar.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {processos.map((processo) => (
        <Card
          key={processo.id}
          className="group relative transition-shadow hover:shadow-md"
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {processo.nomeCliente}
                </h3>
                <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="h-3 w-3 shrink-0" />
                  <span className="truncate text-xs">{processo.telefone}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onEdit(processo)}
                  aria-label={`Editar processo de ${processo.nomeCliente}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Excluir processo de ${processo.nomeCliente}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir processo?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir o processo de{" "}
                        <strong>{processo.nomeCliente}</strong>? Esta ação não
                        pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => void onDelete(processo.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <Hash className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Processo
                  </p>
                  <p className="truncate font-mono text-xs text-foreground">
                    {processo.numeroProcesso}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <FolderOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Pasta
                  </p>
                  <p className="truncate text-xs text-foreground">
                    {processo.numeroPasta}
                  </p>
                </div>
              </div>
            </div>

            {processo.observacoes ? (
              <div className="rounded-md bg-muted/50 px-3 py-2">
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {processo.observacoes}
                </p>
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t pt-2">
              <Badge variant="secondary" className="text-[10px] font-normal">
                Criado em{" "}
                {new Date(processo.criadoEm).toLocaleDateString("pt-BR")}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                Atualizado{" "}
                {new Date(processo.atualizadoEm).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
