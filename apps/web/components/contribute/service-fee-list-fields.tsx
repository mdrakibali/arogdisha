"use client"

import type { ServiceFeeDraft } from "@/types/contribute.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"

type ServiceFeeListFieldsProps = {
  readonly title: string
  readonly description: string
  readonly addButtonLabel: string
  readonly namePlaceholder: string
  readonly feePlaceholder: string
  readonly unitPlaceholder: string
  readonly items: readonly ServiceFeeDraft[]
  readonly onAdd: () => void
  readonly onRemove: (id: string) => void
  readonly onChange: (
    id: string,
    field: keyof Omit<ServiceFeeDraft, "id">,
    value: string,
  ) => void
}

export function ServiceFeeListFields({
  title,
  description,
  addButtonLabel,
  namePlaceholder,
  feePlaceholder,
  unitPlaceholder,
  items,
  onAdd,
  onRemove,
  onChange,
}: ServiceFeeListFieldsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-primary sm:text-2xl">{title}</h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="space-y-3 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-primary sm:text-lg">
                সেবা / পরীক্ষা {index + 1}
              </h3>
              {items.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(item.id)}
                  className="text-destructive hover:text-destructive"
                >
                  মুছুন
                </Button>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${item.id}-name`}>সেবা বা পরীক্ষার নাম</Label>
              <Input
                id={`${item.id}-name`}
                value={item.serviceName}
                onChange={(event) =>
                  onChange(item.id, "serviceName", event.target.value)
                }
                placeholder={namePlaceholder}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-fee`}>প্রকাশিত ফি (৳)</Label>
                <Input
                  id={`${item.id}-fee`}
                  value={item.publishedFee}
                  onChange={(event) =>
                    onChange(item.id, "publishedFee", event.target.value)
                  }
                  placeholder={feePlaceholder}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-unit`}>একক বা পরীক্ষার ধরন</Label>
                <Input
                  id={`${item.id}-unit`}
                  value={item.unitOrType}
                  onChange={(event) =>
                    onChange(item.id, "unitOrType", event.target.value)
                  }
                  placeholder={unitPlaceholder}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${item.id}-effective`}>কার্যকর তারিখ ও উৎস</Label>
              <Input
                id={`${item.id}-effective`}
                value={item.effectiveNote}
                onChange={(event) =>
                  onChange(item.id, "effectiveNote", event.target.value)
                }
                placeholder="প্রকাশিত মূল্যতালিকা / নোটিশ"
              />
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onAdd}
        className="w-full text-base font-semibold text-primary"
      >
        {addButtonLabel}
      </Button>

      <p className="text-xs text-muted-foreground sm:text-sm">
        ফি অজানা হলে খালি রাখুন; অনুমান বা অযাচাইকৃত মূল্য প্রকাশ হবে না।
      </p>
    </div>
  )
}

