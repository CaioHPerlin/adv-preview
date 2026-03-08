"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Case } from "@/lib/types";
import { useEffect, useState } from "react";

interface CaseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  legalCase: Case | null;
  onSave: (data: Omit<Case, "id" | "createdAt" | "updatedAt">) => void;
}

export function CaseFormDialog({
  open,
  onOpenChange,
  legalCase,
  onSave,
}: CaseFormDialogProps) {
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [processNumber, setProcessNumber] = useState("");
  const [folderNumber, setFolderNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!legalCase;

  useEffect(() => {
    if (legalCase) {
      setClientName(legalCase.clientName);
      setPhone(legalCase.phone);
      setProcessNumber(legalCase.processNumber);
      setFolderNumber(legalCase.folderNumber);
      setNotes(legalCase.notes);
    } else {
      setClientName("");
      setPhone("");
      setProcessNumber("");
      setFolderNumber("");
      setNotes("");
    }
    setErrors({});
  }, [legalCase, open]);

  function formatPhone(value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 2) return digits.length ? `(${digits}` : "";
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 11)
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  }

  function handlePhoneChange(value: string) {
    setPhone(formatPhone(value));
    setErrors((prev) => ({ ...prev, phone: "" }));
  }

  function validate() {
    const newErrors: Record<string, string> = {};
    if (!clientName.trim())
      newErrors.clientName = "Nome do cliente é obrigatório";
    if (!phone.trim()) newErrors.phone = "Telefone é obrigatório";
    if (!processNumber.trim())
      newErrors.processNumber = "Número do processo é obrigatório";
    if (!folderNumber.trim())
      newErrors.folderNumber = "Número da pasta é obrigatório";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      clientName: clientName.trim(),
      phone: phone.trim(),
      processNumber: processNumber.trim(),
      folderNumber: folderNumber.trim(),
      notes: notes.trim(),
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Processo" : "Novo Processo"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações do processo abaixo."
              : "Preencha os dados para cadastrar um novo processo."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="clientName">Nome do Cliente</Label>
            <Input
              id="clientName"
              placeholder="Nome completo do cliente"
              value={clientName}
              onChange={(e) => {
                setClientName(e.target.value);
                setErrors((prev) => ({ ...prev, clientName: "" }));
              }}
              aria-invalid={!!errors.clientName}
            />
            {errors.clientName && (
              <p className="text-xs text-destructive">{errors.clientName}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              placeholder="(00) 00000-0000"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              aria-invalid={!!errors.phone}
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="processNumber">N. do Processo</Label>
              <Input
                id="processNumber"
                placeholder="0000000-00.0000.0.00.0000"
                value={processNumber}
                onChange={(e) => {
                  setProcessNumber(e.target.value);
                  setErrors((prev) => ({ ...prev, processNumber: "" }));
                }}
                aria-invalid={!!errors.processNumber}
              />
              {errors.processNumber && (
                <p className="text-xs text-destructive">
                  {errors.processNumber}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="folderNumber">N. da Pasta</Label>
              <Input
                id="folderNumber"
                placeholder="ADV-0000-000"
                value={folderNumber}
                onChange={(e) => {
                  setFolderNumber(e.target.value);
                  setErrors((prev) => ({ ...prev, folderNumber: "" }));
                }}
                aria-invalid={!!errors.folderNumber}
              />
              {errors.folderNumber && (
                <p className="text-xs text-destructive">
                  {errors.folderNumber}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              placeholder="Anotações sobre o processo (opcional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">
              {isEditing ? "Salvar Alterações" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
