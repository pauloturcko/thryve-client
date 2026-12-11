import { PenLine } from "lucide-react";
import { css, styled } from "styled-components";

const fieldBox = css`
  display: inline-block;
  margin: -0.06em -0.22em;
  padding: 0.06em 0.22em;
  border-radius: 0.22em;
  font: inherit;
  line-height: inherit;
  color: inherit;
  letter-spacing: inherit;
  white-space: pre;
  background-color: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(255, 255, 255, 0.06)"
      : "rgba(0, 0, 0, 0.045)"};
  transition: background-color 0.16s ease;
`;

const strongerTint = css`
  background-color: ${({ theme }) =>
    theme.mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.07)"};
`;

export const EditIcon = styled(PenLine)`
  display: inline-block;
  width: 0.38em;
  height: 0.38em;
  margin-left: 0.28em;
  vertical-align: 0.06em;
  opacity: 0.45;
  transition: opacity 0.16s ease;
`;

export const Display = styled.button`
  ${fieldBox};
  border: 0;
  cursor: text;

  &:hover {
    ${strongerTint};
  }

  &:hover ${EditIcon} {
    opacity: 0.85;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryText};
    outline-offset: 2px;
  }
`;

export const Field = styled.span`
  ${fieldBox};
  ${strongerTint};
`;

export const Sizer = styled.span`
  position: relative;
  display: inline-block;
`;

export const Ghost = styled.span`
  visibility: hidden;
`;

export const Input = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  font: inherit;
  line-height: inherit;
  color: inherit;
  letter-spacing: inherit;
  font-variant-numeric: inherit;
  background: none;
  border: 0;
  outline: none;
  caret-color: ${({ theme }) => theme.colors.primaryText};
`;
