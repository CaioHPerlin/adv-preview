"use client"

import { useState, type FormEvent } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Processo, ProcessoInput } from "@/lib/processos/types"
import { normalizePhone, validateProcessoInput, type ProcessoValidationErrors } from "@/lib/processos/validation"

interface ProcessoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  processo: Processo | null
  onSave: (data: ProcessoInput) => Promise<void>
}

export function ProcessoFormDialog({
  open,
  onOpenChange,
  processo,
  onSave,
}: ProcessoFormDialogProps) {
  const [nomeCliente, setNomeCliente] = useState(processo?.nomeCliente ?? "")
  const [telefone, setTelefone] = useState(processo?.telefone ?? "")
  const [numeroProcesso, setNumeroProcesso] = useState(processo?.numeroProcesso ?? "")
  const [numeroPasta, setNumeroPasta] = useState(processo?.numeroPasta ?? "")
  const [observacoes, setObservacoes] = useState(processo?.observacoes ?? "")
  const [errors, setErrors] = useState<ProcessoValidationErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  const isEditing = !!processo

  function handlePhoneChange(value: string) {
    setTelefone(normalizePhone(value))
    setErrors((prev) => ({ ...prev, telefone: "" }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = { nomeCliente, telefone, numeroProcesso, numeroPasta, observacoes }
    const newErrors = validateProcessoInput(data)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setIsSaving(true)
    try {
      await onSave(data)
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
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
            <Label htmlFor="nomeCliente">Nome do Cliente</Label>
            <Input
              id="nomeCliente"
              placeholder="Nome completo do cliente"
              value={nomeCliente}
              onChange={(e) => {
                setNomeCliente(e.target.value)
                setErrors((prev) => ({ ...prev, nomeCliente: "" }))
              }}
              aria-invalid={!!errors.nomeCliente}
            />
            {errors.nomeCliente && (
              <p className="text-xs text-destructive">{errors.nomeCliente}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="telefone">Telefone</Label>
            <Input
              id="telefone"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              aria-invalid={!!errors.telefone}
            />
            {errors.telefone && (
              <p className="text-xs text-destructive">{errors.telefone}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="numeroProcesso">N. do Processo</Label>
              <Input
                id="numeroProcesso"
                placeholder="0000000-00.0000.0.00.0000"
                value={numeroProcesso}
                onChange={(e) => {
                  setNumeroProcesso(e.target.value)
                  setErrors((prev) => ({ ...prev, numeroProcesso: "" }))
                }}
                aria-invalid={!!errors.numeroProcesso}
              />
              {errors.numeroProcesso && (
                <p className="text-xs text-destructive">{errors.numeroProcesso}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="numeroPasta">N. da Pasta</Label>
              <Input
                id="numeroPasta"
                placeholder="ADV-0000-000"
                value={numeroPasta}
                onChange={(e) => {
                  setNumeroPasta(e.target.value)
                  setErrors((prev) => ({ ...prev, numeroPasta: "" }))
                }}
                aria-invalid={!!errors.numeroPasta}
              />
              {errors.numeroPasta && (
                <p className="text-xs text-destructive">{errors.numeroPasta}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              placeholder="Anotações sobre o processo (opcional)"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)} disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Salvando..." : isEditing ? "Salvar Alterações" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
