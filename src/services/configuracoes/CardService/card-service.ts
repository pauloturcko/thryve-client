import { http } from "@/http/http";
import {
  CreateCardParams,
  Card,
  CreditSummary,
  LoadAllCardsResponse,
  UpdateCardParams,
} from "./types";

export const createCardService = {
  createCard: ({
    name,
    cardType,
    cardFlag,
    expiresIn,
    limit,
    spendingCap,
    lastFourDigits,
    bankAccountId,
  }: CreateCardParams) =>
    http.post("/cards/register", {
      name,
      cardType,
      cardFlag,
      expiresIn,
      limit,
      spendingCap,
      lastFourDigits,
      bankAccountId,
    }),
};

export const loadCardsService = {
  loadAll: async (): Promise<Card[]> => {
    const response = await http.get<LoadAllCardsResponse>("/cards/user-cards");
    return response.data.cards;
  },
};

export const loadCreditSummaryService = {
  load: async (month: string): Promise<CreditSummary> => {
    const response = await http.get<CreditSummary>("/cards/credit-summary", {
      params: { month },
    });
    return response.data;
  },
};

export const deleteCardService = {
  deleteCard: ({ id }: { id: number }) =>
    http.delete("/cards/delete", { data: { id } }),
};

export const updateCardService = {
  updateCard: ({ id, ...fields }: UpdateCardParams) =>
    http.patch("/cards/update", { id, ...fields }),
};
