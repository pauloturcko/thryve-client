export type CreateCardParams = {
  name: string;
  cardType: number;
  cardFlag: number;
  expiresIn: string;
  limit: number | null;
  spendingCap: number | null;
  lastFourDigits: string;
  bankAccountId: number | null;
};

export type Card = {
  id: number;
  spendingCap: string | null;
  userId: number;
  name: string;
  limit: string | null;
  cardType: number;
  cardFlag: number;
  expiresIn: string;
  lastFourDigits: string;
  bankAccountId: number | null;
  bankAccount: { id: number; name: string } | null;
  usedLimit: string | null;
  availableLimit: string | null;
};

export type LoadAllCardsResponse = {
  cards: Card[];
};

export type UpdateCardParams = Partial<CreateCardParams> & {
  id: number;
};

export type CreditCardSummary = {
  id: number;
  name: string;
  lastFourDigits: string;
  cardFlag: number;
  limit: string | null;
  spendingCap: string | null;
  monthSpent: string;
  pendingTotal: string;
};

export type CreditSummary = {
  month: string;
  monthSpent: string;
  pendingTotal: string;
  cards: CreditCardSummary[];
};
