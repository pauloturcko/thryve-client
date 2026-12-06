import { useToastContext } from "@/contexts/ToastContext";
import { BANK_ACCOUNTS_QUERY_KEY } from "@/hooks/useBankAccount";
import { EXPENSES_QUERY_KEY } from "@/hooks/useExpense";
import { CREDIT_SUMMARY_QUERY_KEY } from "@/hooks/useCreditSummary";
import {
  confirmExpenseDraftService,
  deleteExpenseDraftService,
  loadExpenseDraftsService,
} from "@/services/gastos/ExpenseDraftService/expense-draft-service";
import { getErrorMessage } from "@/utils/get-error-message";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const EXPENSE_DRAFTS_QUERY_KEY = ["ExpenseDrafts-LoadAll"];

export function useExpenseDraft() {
  const { dispatchToast } = useToastContext();
  const queryClient = useQueryClient();

  const handleError = (error: Error, fallback: string) => {
    dispatchToast({
      type: "error",
      message: getErrorMessage(error, fallback),
    });
  };

  const confirmDraft = useMutation({
    mutationFn: confirmExpenseDraftService.confirmDraft,
    onSuccess: () => {
      dispatchToast({ type: "success", message: "Gasto registrado" });
      queryClient.invalidateQueries({ queryKey: EXPENSE_DRAFTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: BANK_ACCOUNTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CREDIT_SUMMARY_QUERY_KEY });
    },
    onError: (error) => handleError(error, "Erro ao confirmar gasto"),
  });

  const deleteDraft = useMutation({
    mutationFn: deleteExpenseDraftService.deleteDraft,
    onSuccess: () => {
      dispatchToast({ type: "success", message: "Gasto descartado" });
      queryClient.invalidateQueries({ queryKey: EXPENSE_DRAFTS_QUERY_KEY });
    },
    onError: (error) => handleError(error, "Erro ao descartar gasto"),
  });

  return { confirmDraft, deleteDraft };
}

export function useExpenseDraftsList() {
  return useQuery({
    queryKey: EXPENSE_DRAFTS_QUERY_KEY,
    queryFn: loadExpenseDraftsService.loadAll,
  });
}
