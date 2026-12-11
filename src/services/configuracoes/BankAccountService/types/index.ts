export type CreateBankAccountParams = {
  name: string;
  accountType: number;
  balance: number;
};

export type BankAccount = {
  id: number;
  userId: number;
  name: string;
  accountType: number;
  balance: string;
  balanceDate: string;
};

export type LoadAllBankAccountsResponse = {
  bankAccounts: BankAccount[];
};

export type UpdateBankAccountParams = Partial<CreateBankAccountParams> & {
  id: number;
};

export type AdjustBankAccountBalanceParams = {
  id: number;
  balance: number;
};
