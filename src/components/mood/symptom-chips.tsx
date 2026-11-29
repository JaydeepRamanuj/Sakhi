"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FLOW_LABELS, FLOWS, SYMPTOM_IDS, SYMPTOMS, type Flow, type SymptomId } from "@/content/moods";
import { Droplet } from "lucide-react";

export function SymptomChips({ value, onChange }: { value: SymptomId[]; onChange: (v: SymptomId[]) => void }) {
  return (
    <ToggleGroup
      type="multiple"
      variant="chip"
      value={value}
      onValueChange={(v) => onChange(v as SymptomId[])}
      className="flex w-full flex-wrap gap-2"
      aria-label="Body symptoms"
    >
      {SYMPTOM_IDS.map((id) => (
        <ToggleGroupItem key={id} value={id} className="h-10 gap-1.5 px-3.5 text-sm">
          <span aria-hidden>{SYMPTOMS[id].emoji}</span>
          {SYMPTOMS[id].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function FlowChips({ value, onChange }: { value: Flow | undefined; onChange: (v: Flow | undefined) => void }) {
  return (
    <ToggleGroup
      type="single"
      variant="chip"
      value={value ?? ""}
      onValueChange={(v) => onChange((v || undefined) as Flow | undefined)}
      className="grid w-full grid-cols-4 gap-2"
      aria-label="Flow"
    >
      {FLOWS.map((f) => (
        <ToggleGroupItem key={f} value={f} className="h-16 flex-col gap-1 px-1 text-xs">
          <span className="flex h-5 items-center text-rose" aria-hidden>
            {FLOW_LABELS[f].drops === 0 ? (
              <span className="size-2 rounded-full bg-rose" />
            ) : (
              Array.from({ length: FLOW_LABELS[f].drops }, (_, i) => <Droplet key={i} className="size-4" fill="currentColor" />)
            )}
          </span>
          {FLOW_LABELS[f].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
