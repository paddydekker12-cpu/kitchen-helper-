import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus } from "lucide-react"

interface EmptyStateProps {
  emoji: string
  title: string
  description?: string
  actionLabel: string
  onAction: () => void
  className?: string
}

export function EmptyState({
  emoji,
  title,
  description,
  actionLabel,
  onAction,
  className
}: EmptyStateProps) {
  return (
    <Card className={className}>
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-6xl mb-4">{emoji}</div>
        <h2 className="text-xl font-semibold text-white mb-2">{title}</h2>
        {description && (
          <p className="text-dark-400 mb-6 max-w-md">{description}</p>
        )}
        <Button onClick={onAction} className="flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </Button>
      </CardContent>
    </Card>
  )
}
