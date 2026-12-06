import { Button } from "@/components/Atoms/Button";
import { FormInput } from "@/components/Atoms/FormInput";
import { FormWrapper } from "@/components/Atoms/FormWrapper";
import { CategoryType } from "@/constants/enums/category-type-enum";
import {
  ExpenseKind,
  ExpenseKindOptions,
} from "@/constants/enums/expense-kind-enum";
import {
  ExpenseStatusOptions,
  TransactionStatus,
} from "@/constants/enums/transaction-status-enum";
import { CardType } from "@/constants/enums/card-type-enum";
import { PaymentMethod } from "@/constants/enums/payment-method-enum";
import {
  PurchaseMode,
  PurchaseModeOptions,
} from "@/constants/enums/purchase-mode-enum";
import { useBankAccount } from "@/hooks/useBankAccount";
import { useCard } from "@/hooks/useCard";
import { useCategory } from "@/hooks/useCategory";
import { useExpense } from "@/hooks/useExpense";
import { useExpenseDraft } from "@/hooks/useExpenseDraft";
import { usePaymentPreference } from "@/hooks/usePaymentPreference";
import { ExpenseDraft } from "@/services/gastos/ExpenseDraftService/types";
import { Expense } from "@/services/gastos/ExpenseService/types";
import { todayISO } from "@/utils/date";
import { useToastContext } from "@/contexts/ToastContext";
import { useCreditSummary } from "@/hooks/useCreditSummary";
import { capStatus } from "@/utils/spending-cap";
import { formatCurrencyInput } from "@/utils/format";
import { maskCurrency } from "@/utils/masks";
import { parseCurrencyInput } from "@/utils/parse";
import { Mic } from "lucide-react";
import { ChangeEvent } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import * as S from "./styles";
import { useInvalidFormToast } from "@/hooks/useInvalidFormToast";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";

type NewExpenseFormData = {
  descricao: string;
  tipo: string;
  valor: string;
  compra?: string;
  parcelas: string;
  data: string;
  vencimento: string;
  status: string;
  categoria: string;
  conta: string;
  formaPagamento: string;
  cartao?: string;
  observacoes: string;
};

const requiredMessage = "Campo obrigatório";
const placeholderOption = { value: "", label: "Selecione" };

const optionalId = (id: number | null) => (id ? String(id) : "");

const draftDefaults = (draft: ExpenseDraft): NewExpenseFormData => ({
  descricao: draft.description ?? "",
  tipo: String(draft.expenseKind ?? ExpenseKind.Variavel),
  valor: draft.amount ? formatCurrencyInput(Number(draft.amount)) : "",
  compra: String(PurchaseMode.AVista),
  parcelas: "2",
  data: draft.date ?? todayISO(),
  vencimento: "",
  status: String(
    draft.paymentMethodId === PaymentMethod.CartaoCredito
      ? TransactionStatus.Pendente
      : TransactionStatus.Pago
  ),
  categoria: optionalId(draft.categoryId),
  conta: optionalId(draft.bankAccountId),
  formaPagamento: optionalId(draft.paymentMethodId),
  cartao: optionalId(draft.cardId),
  observacoes: "",
});

export const NewExpense = ({
  onClose,
  expense,
  draft,
}: {
  onClose: () => void;
  expense?: Expense;
  draft?: ExpenseDraft;
}) => {
  const formatCurrency = useFormatCurrency();
  const { createExpense, updateExpense } = useExpense();
  const { confirmDraft } = useExpenseDraft();
  const { loadAllCategories } = useCategory();
  const { loadAllBankAccounts } = useBankAccount();
  const { loadPaymentPreferences } = usePaymentPreference();
  const { loadAllCards } = useCard();
  const isEditMode = !!expense;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NewExpenseFormData>({
    defaultValues: draft
      ? draftDefaults(draft)
      : expense
        ? {
            descricao: expense.description,
            tipo: String(expense.expenseKind),
            valor: formatCurrencyInput(Number(expense.amount)),
            compra: String(PurchaseMode.AVista),
            parcelas: "2",
            data: expense.date,
            vencimento: expense.dueDate ?? "",
            status: String(expense.status),
            categoria: String(expense.categoryId),
            conta: String(expense.bankAccountId),
            formaPagamento: expense.paymentMethodId
              ? String(expense.paymentMethodId)
              : "",
            cartao: expense.cardId ? String(expense.cardId) : "",
            observacoes: expense.notes ?? "",
          }
        : {
            descricao: "",
            tipo: String(ExpenseKind.Variavel),
            valor: "",
            compra: String(PurchaseMode.AVista),
            parcelas: "2",
            data: todayISO(),
            vencimento: "",
            status: String(TransactionStatus.Pendente),
            categoria: "",
            conta: "",
            formaPagamento: "",
            cartao: "",
            observacoes: "",
          },
  });

  const descricao = register("descricao", {
    required: requiredMessage,
    maxLength: { value: 150, message: "Máximo de 150 caracteres" },
  });
  const valor = register("valor", {
    required: requiredMessage,
    validate: (value) => {
      if (parseCurrencyInput(value) <= 0)
        return "Informe um valor maior que zero";
      if (
        availableForThisExpense !== null &&
        parseCurrencyInput(value) > availableForThisExpense
      ) {
        return `Passa do limite disponível do cartão (${formatCurrency(availableForThisExpense)})`;
      }
      return true;
    },
  });
  const parcelas = register("parcelas", {
    validate: (value, formValues) => {
      if (Number(formValues.compra) !== PurchaseMode.Parcelado) return true;
      const total = Number(value);
      if (!Number.isInteger(total) || total < 2) return "Mínimo de 2 parcelas";
      if (total > 48) return "Máximo de 48 parcelas";
      return true;
    },
  });
  const data = register("data", { required: requiredMessage });
  const vencimento = register("vencimento");
  const observacoes = register("observacoes", {
    maxLength: { value: 500, message: "Máximo de 500 caracteres" },
  });

  const selectedPaymentMethodId = useWatch({ control, name: "formaPagamento" });
  const selectedCardId = Number(useWatch({ control, name: "cartao" })) || null;
  const selectedStatus = Number(useWatch({ control, name: "status" }));
  const purchaseMode = useWatch({ control, name: "compra" });
  const installments = Number(useWatch({ control, name: "parcelas" })) || 0;
  const amount = parseCurrencyInput(useWatch({ control, name: "valor" }));
  const selectedDate = useWatch({ control, name: "data" }) || todayISO();

  const preferences = loadPaymentPreferences.data ?? [];
  const selectedPreference = preferences.find(
    (preference) =>
      preference.paymentMethodId === Number(selectedPaymentMethodId)
  );
  const selectedMethod = selectedPreference?.paymentMethodId;
  const requiresCard = !!selectedPreference?.paymentMethod.requiresCard;
  const isCreditCard = selectedMethod === PaymentMethod.CartaoCredito;
  const showPurchaseMode = isCreditCard && !isEditMode;
  const isInstallment =
    showPurchaseMode && Number(purchaseMode) === PurchaseMode.Parcelado;

  const expenseCategories = (loadAllCategories.data ?? []).filter(
    (category) => category.type === CategoryType.Despesa
  );
  const categoryOptions = [
    placeholderOption,
    ...expenseCategories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];
  const accountOptions = [
    placeholderOption,
    ...(loadAllBankAccounts.data ?? []).map((bankAccount) => ({
      value: bankAccount.id,
      label: bankAccount.name,
    })),
  ];
  const paymentMethodOptions = [
    placeholderOption,
    ...preferences
      .filter(
        (preference) =>
          preference.isActive ||
          preference.paymentMethodId === expense?.paymentMethodId
      )
      .map((preference) => ({
        value: preference.paymentMethodId,
        label: preference.paymentMethod.name,
      })),
  ];
  const incompatibleCardType =
    selectedMethod === PaymentMethod.CartaoCredito
      ? CardType.Debito
      : selectedMethod === PaymentMethod.CartaoDebito
        ? CardType.Credito
        : null;
  const cardOptions = [
    placeholderOption,
    ...(loadAllCards.data ?? [])
      .filter(
        (card) =>
          card.cardType !== incompatibleCardType || card.id === expense?.cardId
      )
      .map((card) => ({
        value: card.id,
        label: `${card.name} •••• ${card.lastFourDigits}`,
      })),
  ];

  const bankAccounts = loadAllBankAccounts.data ?? [];
  const selectedCard = requiresCard
    ? (loadAllCards.data ?? []).find((card) => card.id === selectedCardId)
    : undefined;
  const keepsOriginalCard = isEditMode && selectedCard?.id === expense?.cardId;
  const lockedAccountId = selectedCard?.bankAccountId
    ? keepsOriginalCard
      ? expense!.bankAccountId
      : selectedCard.bankAccountId
    : null;
  const lockedAccountName = bankAccounts.find(
    (account) => account.id === lockedAccountId
  )?.name;
  const showAccount =
    (requiresCard ? !!selectedCard : !!selectedMethod) && !lockedAccountId;

  const { dispatchToast } = useToastContext();
  const capMonth = selectedDate.slice(0, 7);
  const tracksCap = isCreditCard && !!selectedCard?.spendingCap;
  const creditSummary = useCreditSummary(capMonth, tracksCap);
  const cardSummary = creditSummary.data?.cards.find(
    (card) => card.id === selectedCard?.id
  );
  const countedBefore =
    isEditMode &&
    expense?.cardId === selectedCard?.id &&
    expense?.paymentMethodId === PaymentMethod.CartaoCredito &&
    expense?.date.startsWith(capMonth)
      ? Number(expense.amount)
      : 0;
  const monthShare =
    isInstallment && installments >= 2 ? amount / installments : amount;
  const projectedSpent = cardSummary
    ? Number(cardSummary.monthSpent) - countedBefore + monthShare
    : 0;
  const cap =
    tracksCap && cardSummary
      ? capStatus(projectedSpent, cardSummary.spendingCap)
      : null;

  const occupiesLimit =
    isCreditCard && selectedStatus === TransactionStatus.Pendente;
  const alreadyCounted =
    isEditMode &&
    expense?.cardId === selectedCard?.id &&
    expense?.paymentMethodId === PaymentMethod.CartaoCredito &&
    expense?.status === TransactionStatus.Pendente
      ? Number(expense.amount)
      : 0;
  const availableForThisExpense =
    occupiesLimit && selectedCard?.availableLimit != null
      ? Number(selectedCard.availableLimit) + alreadyCounted
      : null;

  const missingAccounts = loadAllBankAccounts.data?.length === 0;
  const missingCategories =
    loadAllCategories.isSuccess && expenseCategories.length === 0;

  const handleInvalid = useInvalidFormToast();

  const cardSelect = (
    <Controller
      name="cartao"
      control={control}
      shouldUnregister
      rules={{ required: requiredMessage }}
      render={({ field }) => (
        <FormInput.Select
          label="Cartão"
          options={cardOptions}
          required
          error={errors.cartao?.message}
          {...field}
        />
      )}
    />
  );
  const accountSelect = (
    <Controller
      name="conta"
      control={control}
      shouldUnregister
      rules={{
        validate: (value) => !!lockedAccountId || !!value || requiredMessage,
      }}
      render={({ field }) =>
        lockedAccountId ? (
          <FormInput.Select
            label="Conta"
            options={accountOptions}
            required
            disabled
            ref={field.ref}
            value={String(lockedAccountId)}
          />
        ) : (
          <FormInput.Select
            label="Conta"
            options={accountOptions}
            required
            error={errors.conta?.message}
            {...field}
          />
        )
      }
    />
  );
  const purchaseModeSelect = (
    <Controller
      name="compra"
      control={control}
      shouldUnregister
      render={({ field }) => (
        <FormInput.Select
          label="Compra"
          options={PurchaseModeOptions}
          {...field}
          value={field.value ?? String(PurchaseMode.AVista)}
        />
      )}
    />
  );

  const afterSave = () => {
    if (cap && cap.level !== "ok" && selectedCard) {
      dispatchToast({
        type: "warning",
        message:
          cap.level === "over"
            ? `Você passou do teto do ${selectedCard.name} este mês`
            : `Você já usou ${Math.round(cap.ratio * 100)}% do teto do ${selectedCard.name}`,
      });
    }
    onClose();
  };

  const onSubmit: SubmitHandler<NewExpenseFormData> = (formData) => {
    const payload = {
      description: formData.descricao.trim(),
      expenseKind: Number(formData.tipo),
      amount: parseCurrencyInput(formData.valor),
      date: formData.data,
      dueDate: formData.vencimento || null,
      status: Number(formData.status),
      categoryId: Number(formData.categoria),
      bankAccountId: lockedAccountId ?? Number(formData.conta),
      paymentMethodId: Number(formData.formaPagamento),
      cardId: requiresCard && formData.cartao ? Number(formData.cartao) : null,
      notes: formData.observacoes.trim() || null,
    };

    if (isEditMode && expense) {
      updateExpense.mutate(
        { id: expense.id, ...payload },
        { onSuccess: afterSave }
      );
      return;
    }

    const installmentsPayload = isInstallment
      ? Number(formData.parcelas)
      : undefined;

    if (draft) {
      confirmDraft.mutate(
        { draftId: draft.id, ...payload, installments: installmentsPayload },
        { onSuccess: afterSave }
      );
      return;
    }

    createExpense.mutate(
      { ...payload, installments: installmentsPayload },
      { onSuccess: afterSave }
    );
  };

  const submitLabel = draft
    ? "Confirmar gasto"
    : isEditMode
      ? "Atualizar"
      : "Salvar";

  return (
    <FormWrapper onSubmit={handleSubmit(onSubmit, handleInvalid)}>
      {draft && (
        <S.VoiceNote>
          <Mic size={15} />
          <span>
            Registrado por voz: <em>“{draft.transcript}”</em>
          </span>
        </S.VoiceNote>
      )}
      {missingAccounts && (
        <S.Notice>
          Cadastre uma conta em Configurações › Contas antes de lançar gastos.
        </S.Notice>
      )}
      {missingCategories && (
        <S.Notice>
          Cadastre uma categoria de despesa em Configurações › Categorias.
        </S.Notice>
      )}
      <FormInput.Text
        label="Descrição"
        placeholder="Ex: Aluguel"
        required
        error={errors.descricao?.message}
        {...descricao}
      />
      <FormInput.Text
        label={isInstallment ? "Valor total" : "Valor"}
        placeholder="Ex: 1.200,00"
        inputMode="numeric"
        required
        error={errors.valor?.message}
        {...valor}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          event.target.value = maskCurrency(event.target.value);
          valor.onChange(event);
        }}
      />
      {isEditMode && expense?.installmentTotal && (
        <S.Hint>
          Parcela {expense.installmentNumber} de {expense.installmentTotal}: as
          alterações valem só para esta parcela.
        </S.Hint>
      )}
      <S.Row>
        <FormInput.Text
          label="Data"
          type="date"
          required
          error={errors.data?.message}
          {...data}
        />
        <FormInput.Text
          label="Vencimento"
          type="date"
          error={errors.vencimento?.message}
          {...vencimento}
        />
      </S.Row>
      <S.Row>
        <Controller
          name="tipo"
          control={control}
          rules={{ required: requiredMessage }}
          render={({ field }) => (
            <FormInput.Select
              label="Tipo"
              options={ExpenseKindOptions}
              required
              error={errors.tipo?.message}
              {...field}
            />
          )}
        />
        <Controller
          name="status"
          control={control}
          rules={{ required: requiredMessage }}
          render={({ field }) => (
            <FormInput.Select
              label="Status"
              options={ExpenseStatusOptions}
              required
              error={errors.status?.message}
              {...field}
            />
          )}
        />
      </S.Row>
      <S.Row>
        <Controller
          name="categoria"
          control={control}
          rules={{ required: requiredMessage }}
          render={({ field }) => (
            <FormInput.Select
              label="Categoria"
              options={categoryOptions}
              required
              error={errors.categoria?.message}
              {...field}
            />
          )}
        />
        <Controller
          name="formaPagamento"
          control={control}
          rules={{ required: requiredMessage }}
          render={({ field }) => (
            <FormInput.Select
              label="Forma de pagamento"
              options={paymentMethodOptions}
              required
              error={errors.formaPagamento?.message}
              {...field}
            />
          )}
        />
      </S.Row>
      {requiresCard && (
        <S.Row>
          {cardSelect}
          {showPurchaseMode && purchaseModeSelect}
        </S.Row>
      )}
      {selectedCard && isCreditCard && selectedCard.availableLimit != null && (
        <S.Hint>
          Limite disponível:{" "}
          {formatCurrency(Number(selectedCard.availableLimit))}. No crédito, o
          valor vai para a fatura e não sai do saldo da conta.
        </S.Hint>
      )}
      {(showAccount || isInstallment) && (
        <S.Row>
          {showAccount && accountSelect}
          {isInstallment && (
            <FormInput.Text
              label="Parcelas"
              type="number"
              min={2}
              max={48}
              required
              error={errors.parcelas?.message}
              {...parcelas}
            />
          )}
        </S.Row>
      )}
      {lockedAccountName && (
        <S.Hint>
          Este cartão está vinculado à conta {lockedAccountName}: o gasto entra
          nela.
        </S.Hint>
      )}
      {cap &&
        cardSummary?.spendingCap &&
        selectedCard &&
        (cap.level === "ok" ? (
          <S.Hint>
            Teto do mês no {selectedCard.name}: {formatCurrency(projectedSpent)}{" "}
            de {formatCurrency(Number(cardSummary.spendingCap))} com este gasto.
          </S.Hint>
        ) : (
          <S.Notice>
            {cap.level === "over" ? "Passa do teto" : "Perto do teto"} do{" "}
            {selectedCard.name}: {formatCurrency(projectedSpent)} de{" "}
            {formatCurrency(Number(cardSummary.spendingCap))} no mês com este
            gasto ({Math.round(cap.ratio * 100)}%).
          </S.Notice>
        ))}
      {isInstallment && installments >= 2 && amount > 0 && (
        <S.Hint>
          {installments}x de {formatCurrency(amount / installments)}, uma por
          mês a partir da data do gasto.
        </S.Hint>
      )}
      <FormInput.Text
        label="Observações"
        placeholder="Opcional"
        error={errors.observacoes?.message}
        {...observacoes}
      />
      <S.Actions>
        <Button type="submit">{submitLabel}</Button>
        <Button
          variant="cancel"
          onClick={onClose}
        >
          Cancelar
        </Button>
      </S.Actions>
    </FormWrapper>
  );
};
