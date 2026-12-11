import { http } from "@/http/http";
import { todayISO } from "@/utils/date";
import {
  AdjustBankAccountBalanceParams,
  CreateBankAccountParams,
  BankAccount,
  LoadAllBankAccountsResponse,
  UpdateBankAccountParams,
} from "./types";

export const createBankAccountService = {
  createBankAccount: ({
    name,
    accountType,
    balance,
  }: CreateBankAccountParams) =>
    http.post("/bank-accounts/register", {
      name,
      accountType,
      balance,
      balanceDate: todayISO(),
    }),
};

export const loadBankAccountsService = {
  loadAll: async (): Promise<BankAccount[]> => {
    const response = await http.get<LoadAllBankAccountsResponse>(
      "/bank-accounts/user-bank-accounts"
    );
    return response.data.bankAccounts;
  },
};

export const deleteBankAccountService = {
  deleteBankAccount: ({ id }: { id: number }) =>
    http.delete("/bank-accounts/delete", { data: { id } }),
};

export const updateBankAccountService = {
  updateBankAccount: ({ id, ...fields }: UpdateBankAccountParams) =>
    http.patch("/bank-accounts/update", { id, ...fields }),
};

export const adjustBankAccountBalanceService = {
  adjustBalances: async (adjustments: AdjustBankAccountBalanceParams[]) => {
    for (const { id, balance } of adjustments) {
      await http.patch("/bank-accounts/adjust-balance", { id, balance });
    }
  },
};
