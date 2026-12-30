"use client"

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { cn } from "cn"
import { Search, X } from "lucide-react"

import { Button } from "../ui/button"
import { Input } from "../ui/input"

type SearchInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "ref"
> & {
  /** Leave out inside a plain form, which reads the field by its name. */
  readonly value?: string
  readonly defaultValue?: string
  readonly onValueChange?: (value: string) => void
  readonly inputClassName?: string
}

/** A search field with our own clear button in place of the browser's. */
export function SearchInput({
  value,
  defaultValue = "",
  onValueChange,
  className,
  inputClassName,
  ...props
}: SearchInputProps) {
  const field = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState(defaultValue)
  const text = value ?? typed

  function change(next: string) {
    setTyped(next)
    onValueChange?.(next)
  }

  // On a slow phone people type before the page is ready. That text is kept.
  const takeEarlyText = useEffectEvent(() => {
    const early = field.current?.value ?? ""
    if (early !== text) change(early)
  })
  useEffect(() => takeEarlyText(), [])

  return (
    <div className={cn("relative min-w-0", className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-action"
        aria-hidden="true"
      />
      <Input
        {...props}
        ref={field}
        type="search"
        value={text}
        onChange={(event) => change(event.target.value)}
        className={cn(
          "h-12 rounded-xl bg-background pr-12 pl-11 text-base md:text-base [&::-webkit-search-cancel-button]:hidden",
          inputClassName,
        )}
      />
      {text ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="লেখা মুছুন"
          onClick={() => {
            change("")
            field.current?.focus()
          }}
          className="group absolute top-1/2 right-0.5 size-11 -translate-y-1/2 hover:bg-transparent"
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-primary">
            <X className="size-4" aria-hidden="true" />
          </span>
        </Button>
      ) : null}
    </div>
  )
}
