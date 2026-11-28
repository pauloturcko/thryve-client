import { http } from "@/http/http";
import {
  ConfirmExpenseDraftParams,
  ExpenseDraft,
  LoadAllExpenseDraftsResponse,
} from "./types";

export const loadExpenseDraftsService = {
  loadAll: async (): Promise<ExpenseDraft[]> => {
    const response = await http.get<LoadAllExpenseDraftsResponse>(
      "/expense-drafts/user-drafts"
    );
    return response.data.drafts;
  },
};

export const confirmExpenseDraftService = {
  confirmDraft: (params: ConfirmExpenseDraftParams) =>
    http.post("/expense-drafts/confirm", params),
};

export const deleteExpenseDraftService = {
  deleteDraft: ({ id }: { id: number }) =>
    http.delete("/expense-drafts/delete", { data: { id } }),
};
