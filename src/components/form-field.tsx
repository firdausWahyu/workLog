import { View, Text, TextInput } from "react-native";
import type { KeyboardTypeOptions } from "react-native";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";

type Props = {
  label?: string;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
};

export function FormField({
  label,
  placeholder,
  keyboardType = "default",
  multiline = false,
  value,
  onChangeText,
  secureTextEntry,
  autoCapitalize,
}: Props) {
  const styles = useStyles();
  const { colors } = useAppTheme();
  return (
    <View style={styles.fieldWrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
        <TextInput
          style={[styles.input, multiline && styles.inputMultiline]}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          multiline={multiline}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
        />
    </View>
  );
}