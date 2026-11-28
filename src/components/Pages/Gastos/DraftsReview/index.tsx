"use client";

import { Button } from "@/components/Atoms/Button";
import { useExpenseDraftsList } from "@/hooks/useExpenseDraft";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { ExpenseDraft } from "@/services/gastos/ExpenseDraftService/types";
import { formatDateBR } from "@/utils/date";
import { Inbox, Mic, Trash2 } from "lucide-react";
import * as S from "./styles";

type DraftsListProps = {
  onReview: (draft: ExpenseDraft) => void;
  onDiscard: (draft: ExpenseDraft) => void;
  onClose: () => void;
};

export const draftTitle = (draft: ExpenseDraft) =>
  draft.description ?? `“${draft.transcript}”`;

export const DraftsReviewButton = ({
  count,
  onClick,
}: {
  count: number;
  onClick: () => void;
}) => (
  <S.TriggerButton
    type="button"
    onClick={onClick}
    aria-label={`${count} ${count === 1 ? "gasto" : "gastos"} para revisar`}
  >
    <S.Dot aria-hidden="true" />A revisar <span>{count}</span>
  </S.TriggerButton>
);

export const DraftsList = ({
  onReview,
  onDiscard,
  onClose,
}: DraftsListProps) => {
  const formatCurrency = useFormatCurrency();
  const drafts = useExpenseDraftsList().data ?? [];

  const closeButton = (
    <S.Footer>
      <Button
        variant="cancel"
        onClick={onClose}
      >
        Fechar
      </Button>
    </S.Footer>
  );

  if (drafts.length === 0) {
    return (
      <S.Wrapper>
        <S.EmptyState>
          <Inbox size={28} />
          <p>Nenhum gasto para revisar.</p>
        </S.EmptyState>
        {closeButton}
      </S.Wrapper>
    );
  }

  return (
    <S.Wrapper>
      <S.Intro>
        Gastos falados no app. Complete o que faltou e confirme para entrarem
        nos seus gastos.
      </S.Intro>
      <S.List>
        {drafts.map((draft) => (
          <S.Item key={draft.id}>
            <S.IconWrapper>
              <Mic size={18} />
            </S.IconWrapper>
            <S.Info>
              <S.ItemTitle>{draftTitle(draft)}</S.ItemTitle>
              <S.Details>
                {[
                  draft.date && formatDateBR(draft.date),
                  draft.amount
                    ? formatCurrency(Number(draft.amount))
                    : "Sem valor",
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </S.Details>
            </S.Info>
            <S.Actions>
              <S.ReviewButton
                type="button"
                onClick={() => onReview(draft)}
              >
                Revisar
              </S.ReviewButton>
              <S.DiscardButton
                type="button"
                aria-label={`Descartar ${draftTitle(draft)}`}
                title="Descartar"
                onClick={() => onDiscard(draft)}
              >
                <Trash2 size={18} />
              </S.DiscardButton>
            </S.Actions>
          </S.Item>
        ))}
      </S.List>
      {closeButton}
    </S.Wrapper>
  );
};
