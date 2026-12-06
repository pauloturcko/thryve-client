export const CAP_WARNING_RATIO = 0.8;

export type CapLevel = "ok" | "near" | "over";

export type CapStatus = {
  ratio: number;
  level: CapLevel;
};

export const capStatus = (spent: number, cap: string | number | null) => {
  const capValue = Number(cap);
  if (!cap || capValue <= 0) return null;

  const ratio = spent / capValue;
  const level: CapLevel =
    ratio >= 1 ? "over" : ratio >= CAP_WARNING_RATIO ? "near" : "ok";
  return { ratio, level } satisfies CapStatus;
};
