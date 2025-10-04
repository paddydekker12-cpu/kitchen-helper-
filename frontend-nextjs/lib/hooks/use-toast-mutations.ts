import { useToast } from "@/components/ui/use-toast"

export function useToastMutations() {
  const { toast } = useToast()

  const showSuccess = (title: string, description?: string) => {
    toast({
      title,
      description,
      variant: "success",
    })
  }

  const showError = (title: string, description?: string) => {
    toast({
      title,
      description,
      variant: "destructive",
    })
  }

  const showInfo = (title: string, description?: string) => {
    toast({
      title,
      description,
    })
  }

  return {
    showSuccess,
    showError,
    showInfo,
  }
}
