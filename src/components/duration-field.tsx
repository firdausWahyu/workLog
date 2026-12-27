import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";

type Props = {
  label: string;
  value: string; // HH:MM
  onChange: (value: string) => void;
};

export function DurationField({ label, value, onChange }: Props) {
  const styles = useStyles();
  const { colors } = useAppTheme();
  const [show, setShow] = useState(false);
  const [h, m] = (value || "00:00").split(":").map(Number);

  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        onPress={() => setShow(true)}
        style={[styles.input, styles.pickerInput]}

      >
        <Text style={styles.jobTitle}>{value || "00:00"}</Text>
        <Ionicons name="time-outline" size={20} color={colors.primary} />
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          mode="time"
          display="spinner"
          is24Hour
          value={new Date(2000, 0, 1, h, m)}
          onChange={(event, date) => {
            setShow(false);
            if (event.type === "set" && date) {
              const hh = String(date.getHours()).padStart(2, "0");
              const mm = String(date.getMinutes()).padStart(2, "0");
              onChange(`${hh}:${mm}`);
            }
          }}
        />
      )}
    </View>
  );
}