import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FormField } from "@/components/form-field";
import { signIn, signUp } from "@/functions/auth";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useStyles } from "@/hooks/use-styles";
import * as Haptics from "expo-haptics";

export default function LoginScreen() {
  const styles = useStyles();
  const { colors } = useAppTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    setInfo(null);

    try {
      if (isSignUp) {
        const data = await signUp(email.trim(), password);
        if (!data.session) {
          setInfo("Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.");
          setIsSignUp(false);
        }
      } else {
        await signIn(email.trim(), password);
      }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>{isSignUp ? "Daftar" : "Masuk"}</Text>

      <View style={styles.card}>
        <FormField
          label="Email"
          placeholder="nama@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <FormField
          label="Password"
          placeholder="Minimal 6 karakter"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />

        {error && (
          <Text style={[styles.label, { color: colors.stop }]}>{error}</Text>
        )}
        {info && (
          <Text style={[styles.label, { color: colors.play }]}>{info}</Text>
        )}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, submitting && { opacity: 0.6 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.saveText}>{isSignUp ? "Daftar" : "Masuk"}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
        <Text style={[styles.label, { textAlign: "center" }]}>
          {isSignUp ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}