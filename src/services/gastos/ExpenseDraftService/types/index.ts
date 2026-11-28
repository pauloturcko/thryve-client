import { CreateExpenseParams } from "@/services/gastos/ExpenseService/types";

export type ExpenseDraft = {
  id: number;
  transcript: string;
  description: string | null;
  amount: string | null;
  date: string | null;
  expenseKind: number | null;
  categoryId: number | null;
  bankAccountId: number | null;
  paymentMethodId: number | null;
  cardId: number | null;
  createdAt: string;
  updatedAt: string;
};

export type LoadAllExpenseDraftsResponse = {
  drafts: ExpenseDraft[];
};

export type ConfirmExpenseDraftParams = CreateExpenseParams & {
  draftId: number;
};
