"use client";

import { useState } from "react";
import { useTheme } from "styled-components";
import { MagicBento } from "@/components/Organisms/MagicBento";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { CreditSummary } from "@/services/configuracoes/CardService/types";
import { formatMonthLabel, shiftMonth } from "@/utils/date";
import { CapLevel, capStatus } from "@/utils/spending-cap";
import * as S from "./styles";

const ALL_CARDS = "all";

type CreditCardsTileProps = {
  summary: CreditSummary;
};

export const CreditCardsTile = ({ summary }: CreditCardsTileProps) => {
  const theme = useTheme();
  const formatCurrency = useFormatCurrency();
  const [selected, setSelected] = useState<number | typeof ALL_CARDS>(
    ALL_CARDS
  );

  const card = summary.cards.find((item) => item.id === selected);
  const monthSpent = Number(card ? card.monthSpent : summary.monthSpent);
  const pendingTotal = Number(card ? card.pendingTotal : summary.pendingTotal);
  const cap = card ? capStatus(monthSpent, card.spendingCap) : null;
  const alerts = summary.cards
    .map((item) => ({
      item,
      cap: capStatus(Number(item.monthSpent), item.spendingCap),
    }))
    .filter(({ cap }) => cap && cap.level !== "ok");

  const monthLabel = formatMonthLabel(summary.month).toLowerCase();
  const billLabel = formatMonthLabel(
    shiftMonth(summary.month, 1)
  ).toLowerCase();
  const levelColor = (level: CapLevel) =>
    level === "over"
      ? theme.colors.danger
      : level === "near"
        ? theme.colors.warning
        : theme.colors.success;

  return (
    <>
      <MagicBento.Header>
        <span>Cartões de crédito</span>
        <S.Chips
          role="tablist"
          aria-label="Cartão exibido"
        >
          {[
            { id: ALL_CARDS as number | typeof ALL_CARDS, name: "Todos" },
            ...summary.cards,
          ].map((item) => (
            <S.Chip
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected === item.id}
              $active={selected === item.id}
              onClick={() => setSelected(item.id)}
            >
              {item.name}
            </S.Chip>
          ))}
        </S.Chips>
      </MagicBento.Header>
      <MagicBento.Footer>
        <MagicBento.Figure $size="lg">
          {formatCurrency(monthSpent)}
        </MagicBento.Figure>
        <MagicBento.Note>
          No crédito em {monthLabel}, para pagar em {billLabel} · em aberto{" "}
          {formatCurrency(pendingTotal)}
        </MagicBento.Note>
        {card?.spendingCap && cap && (
          <S.CapMeter>
            <S.CapTrack aria-hidden="true">
              <S.CapFill
                style={{
                  width: `${Math.min(cap.ratio, 1) * 100}%`,
                  background: levelColor(cap.level),
                }}
              />
            </S.CapTrack>
            <S.CapText
              style={{
                color: cap.level === "ok" ? undefined : levelColor(cap.level),
              }}
            >
              {cap.level === "over"
                ? "Passou do teto: "
                : cap.level === "near"
                  ? "Perto do teto: "
                  : "Teto: "}
              {formatCurrency(monthSpent)} de{" "}
              {formatCurrency(Number(card.spendingCap))} (
              {Math.round(cap.ratio * 100)}%)
            </S.CapText>
          </S.CapMeter>
        )}
        {card && !card.spendingCap && (
          <S.CapText>
            Sem teto definido. Dá para definir em Configurações › Cartões.
          </S.CapText>
        )}
        {!card && alerts.length > 0 && (
          <S.CapText style={{ color: theme.colors.warning }}>
            {alerts
              .map(({ item, cap }) =>
                cap?.level === "over"
                  ? `${item.name} passou do teto`
                  : `${item.name} está perto do teto`
              )
              .join(" · ")}
          </S.CapText>
        )}
      </MagicBento.Footer>
    </>
  );
};
