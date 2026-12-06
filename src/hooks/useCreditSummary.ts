import { loadCreditSummaryService } from "@/services/configuracoes/CardService/card-service";
import { useQuery } from "@tanstack/react-query";

export const CREDIT_SUMMARY_QUERY_KEY = ["Cards-CreditSummary"];

export function useCreditSummary(month: string, enabled = true) {
  return useQuery({
    queryKey: [...CREDIT_SUMMARY_QUERY_KEY, month],
    queryFn: () => loadCreditSummaryService.load(month),
    enabled,
  });
}
