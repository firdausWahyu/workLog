import { useMemo } from "react";
import { createStyles } from "@/styles/style";
import { useAppTheme } from "@/hooks/use-app-theme";

export function useStyles() {
  const { colors } = useAppTheme();
  return useMemo(() => createStyles(colors), [colors]);
}