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
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Processo } from "@/lib/processos/types";
import { FileText, Pencil, Trash2 } from "lucide-react";

interface ProcessosTableProps {
  processos: Processo[];
  onEdit: (processo: Processo) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ProcessosTable({
  processos,
  onEdit,
  onDelete,
}: ProcessosTableProps) {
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
    <TooltipProvider>
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="font-semibold">Nome do Cliente</TableHead>
              <TableHead className="font-semibold">Telefone</TableHead>
              <TableHead className="font-semibold">N. do Processo</TableHead>
              <TableHead className="font-semibold">N. da Pasta</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">
                Observações
              </TableHead>
              <TableHead className="font-semibold text-right w-[100px]">
                Ações
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {processos.map((processo) => (
              <TableRow key={processo.id}>
                <TableCell className="font-medium">
                  {processo.nomeCliente}
                </TableCell>
                <TableCell>{processo.telefone}</TableCell>
                <TableCell className="font-mono text-xs">
                  {processo.numeroProcesso}
                </TableCell>
                <TableCell>{processo.numeroPasta}</TableCell>
                <TableCell className="hidden md:table-cell max-w-[200px]">
                  {processo.observacoes ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="truncate block cursor-default">
                          {processo.observacoes}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        className="max-w-xs text-sm"
                      >
                        {processo.observacoes}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(processo)}
                      aria-label={`Editar processo de ${processo.nomeCliente}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Excluir processo de ${processo.nomeCliente}`}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir processo?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir o processo de{" "}
                            <strong>{processo.nomeCliente}</strong>? Esta ação
                            não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => void onDelete(processo.id)}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
