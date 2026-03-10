import { useMantineColorScheme, useMantineTheme } from "@mantine/core";

export function useThemeColors() {
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();
  const colors =
    colorScheme === 'dark' ? theme.other.dark : theme.other.light;
  return colors;
}