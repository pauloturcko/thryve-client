"use client";

import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { formatCurrencyInput } from "@/utils/format";
import { maskCurrency } from "@/utils/masks";
import * as S from "./styles";

const maskSignedCurrency = (value: string) =>
  `${value.trim().startsWith("-") ? "-" : ""}${maskCurrency(value)}`;

const parseCurrency = (value: string) =>
  Number(value.replace(/\./g, "").replace(",", "."));

const toCents = (value: number) => Math.round(value * 100);

type MoneyFieldProps = {
  value: number;
  label: string;
  onSave: (value: number) => void;
  onClose: () => void;
};

export const MoneyField = ({
  value,
  label,
  onSave,
  onClose,
}: MoneyFieldProps) => {
  const formatCurrency = useFormatCurrency();
  const [draft, setDraft] = useState(() => formatCurrencyInput(value));
  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    inputRef.current?.select();
  }, []);

  const finish = (save: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const parsed = parseCurrency(draft);
    if (
      save &&
      draft.replace("-", "").trim() &&
      Number.isFinite(parsed) &&
      toCents(parsed) !== toCents(value)
    ) {
      onSave(parsed);
    }
    onClose();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finish(true);
    } else if (event.key === "Escape") {
      finish(false);
    }
  };

  const symbol = formatCurrency(0).replace(/[\d.,\s-]/g, "");
  return (
    <S.Field>
      {symbol && `${symbol} `}
      <S.Sizer>
        <S.Ghost aria-hidden="true">{draft || "0"} </S.Ghost>
        <S.Input
          ref={inputRef}
          value={draft}
          inputMode="decimal"
          aria-label={label}
          onChange={(event) => setDraft(maskSignedCurrency(event.target.value))}
          onKeyDown={handleKeyDown}
          onBlur={() => finish(true)}
        />
      </S.Sizer>
    </S.Field>
  );
};

type EditableMoneyProps = Omit<MoneyFieldProps, "onClose"> & {
  onEditingChange?: (editing: boolean) => void;
};

export const EditableMoney = ({
  value,
  label,
  onSave,
  onEditingChange,
}: EditableMoneyProps) => {
  const formatCurrency = useFormatCurrency();
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    onEditingChange?.(isEditing);
  }, [isEditing, onEditingChange]);

  if (isEditing) {
    return (
      <MoneyField
        value={value}
        label={label}
        onSave={onSave}
        onClose={() => setIsEditing(false)}
      />
    );
  }

  return (
    <S.Display
      type="button"
      title="Clique para ajustar"
      aria-label={`${label}: ${formatCurrency(value)}. Clique para ajustar`}
      onClick={() => setIsEditing(true)}
    >
      {formatCurrency(value)}
      <S.EditIcon aria-hidden="true" />
    </S.Display>
  );
};
