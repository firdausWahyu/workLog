import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { formatDate } from "@/functions/worklogs";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";

type Props = {
  label: string;
  value: string; // DD/MM/YYYY
  onChange: (value: string) => void;
};

export function DateField({ label, value, onChange }: Props) {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const [show, setShow] = useState(false);
  const [d, m, y] = value.split("/").map(Number);

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        onPress={() => setShow(true)}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          borderWidth: 1,
          borderColor: colors.textMuted,
          borderRadius: 8,
          padding: 12,
          marginTop: 4,
        }}
      >
        <Text style={styles.jobTitle}>{value}</Text>
        <Ionicons name="calendar-outline" size={20} color={colors.primary} />
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          mode="date"
          value={new Date(y, m - 1, d)}
          onChange={(event, date) => {
            setShow(false);
            if (event.type === "set" && date) onChange(formatDate(date));
          }}
        />
      )}
    </View>
  );
}