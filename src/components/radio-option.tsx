import { Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function RadioOption({ label, selected, onPress }: Props) {
    const styles = useStyles();
    const { colors } = useAppTheme();
  return (
    <TouchableOpacity style={styles.radioRow} onPress={onPress}>
      <Text style={[styles.radioText, selected && styles.radioTextSelected]}>
        {label}
      </Text>
      <Ionicons
        name={selected ? "radio-button-on" : "radio-button-off"}
        size={24}
        color={selected ? colors.primary : colors.textMuted}
      />
    </TouchableOpacity>
  );
}