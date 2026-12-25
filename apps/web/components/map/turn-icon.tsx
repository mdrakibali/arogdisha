import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  MapPinCheck,
  Undo2,
} from "lucide-react"

import type { RouteStep } from "@/lib/route-directions"

const ICONS = {
  left: CornerUpLeft,
  right: CornerUpRight,
  straight: ArrowUp,
  back: Undo2,
  arrive: MapPinCheck,
} as const satisfies Record<RouteStep["turn"], unknown>

export function TurnIcon({
  turn,
  className,
}: {
  readonly turn: RouteStep["turn"]
  readonly className?: string
}) {
  const Icon = ICONS[turn]
  return <Icon className={className} aria-hidden="true" />
}
