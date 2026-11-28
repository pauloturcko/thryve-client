import { createElement } from "react";
import { DraftsList, draftTitle } from "@/components/Pages/Gastos/DraftsReview";
import { NewExpense } from "@/components/Pages/Gastos/FormModal";
import { useModalContext } from "@/contexts/ModalContext";
import { useConfirm } from "@/hooks/useConfirm";
import { useExpenseDraft, useExpenseDraftsList } from "@/hooks/useExpenseDraft";
import { ExpenseDraft } from "@/services/gastos/ExpenseDraftService/types";

export const useDraftsReview = () => {
  const { openModal } = useModalContext();
  const { confirm } = useConfirm();
  const { deleteDraft } = useExpenseDraft();
  const drafts = useExpenseDraftsList().data ?? [];

  const openReview = (draft: ExpenseDraft) => {
    openModal({
      title: "Revisar Gasto",
      render: (close) => createElement(NewExpense, { onClose: close, draft }),
    });
  };

  const discard = (draft: ExpenseDraft) => {
    confirm({
      title: "Descartar gasto",
      message: `Tem certeza que deseja descartar o gasto ${draftTitle(draft)}? Ele não vai entrar nos seus gastos.`,
      confirmLabel: "Descartar",
      danger: true,
      onConfirm: () => deleteDraft.mutate({ id: draft.id }),
    });
  };

  const openDraftsList = () => {
    openModal({
      title: "Gastos para revisar",
      render: (close) =>
        createElement(DraftsList, {
          onReview: openReview,
          onDiscard: discard,
          onClose: close,
        }),
    });
  };

  return { pendingCount: drafts.length, openDraftsList };
};
