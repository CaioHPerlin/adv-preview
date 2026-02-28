"use client"

import { useState, useEffect } from "react"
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
import type { Processo } from "@/lib/types"

interface ProcessoFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  processo: Processo | null
  onSave: (data: Omit<Processo, "id" | "criadoEm" | "atualizadoEm">) => void
}

export function ProcessoFormDialog({
  open,
  onOpenChange,
  processo,
  onSave,
}: ProcessoFormDialogProps) {
  const [nomeCliente, setNomeCliente] = useState("")
  const [telefone, setTelefone] = useState("")
  const [numeroProcesso, setNumeroProcesso] = useState("")
  const [numeroPasta, setNumeroPasta] = useState("")
  const [observacoes, setObservacoes] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isEditing = !!processo

  useEffect(() => {
    if (processo) {
      setNomeCliente(processo.nomeCliente)
      setTelefone(processo.telefone)
      setNumeroProcesso(processo.numeroProcesso)
      setNumeroPasta(processo.numeroPasta)
      setObservacoes(processo.observacoes)
    } else {
      setNomeCliente("")
      setTelefone("")
      setNumeroProcesso("")
      setNumeroPasta("")
      setObservacoes("")
    }
    setErrors({})
  }, [processo, open])

  function formatPhone(value: string) {
    const digits = value.replace(/\D/g, "")
    if (digits.length <= 2) return digits.length ? `(${digits}` : ""
    if (digits.length <= 7)
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    if (digits.length <= 11)
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
  }

  function handlePhoneChange(value: string) {
    setTelefone(formatPhone(value))
    setErrors((prev) => ({ ...prev, telefone: "" }))
  }

  function validate() {
    const newErrors: Record<string, string> = {}
    if (!nomeCliente.trim()) newErrors.nomeCliente = "Nome do cliente é obrigatório"
    if (!telefone.trim()) newErrors.telefone = "Telefone é obrigatório"
    if (!numeroProcesso.trim()) newErrors.numeroProcesso = "Número do processo é obrigatório"
    if (!numeroPasta.trim()) newErrors.numeroPasta = "Número da pasta é obrigatório"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    onSave({
      nomeCliente: nomeCliente.trim(),
      telefone: telefone.trim(),
      numeroProcesso: numeroProcesso.trim(),
      numeroPasta: numeroPasta.trim(),
      observacoes: observacoes.trim(),
    })
    onOpenChange(false)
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
  )
}
