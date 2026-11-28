import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { palette, radii, spacing } from "@qurl/ui";

export default function AccountScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    fetch("/identity/account", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error("We could not load your account.");
        return response.json() as Promise<{ email: string }>;
      })
      .then((account) => setEmail(account.email))
      .catch(() => setError("We could not load your account. Refresh and try again."));
  }, []);

  async function signOut() {
    if (Platform.OS !== "web") return;
    setBusy(true);
    setError("");
    const csrf = document.cookie
      .split("; ")
      .find((part) => part.startsWith("passage_csrf="))
      ?.slice("passage_csrf=".length);
    try {
      const response = await fetch("/identity/logout", {
        method: "POST",
        credentials: "include",
        headers: csrf ? { "X-CSRF-Token": csrf } : {},
      });
      if (!response.ok) throw new Error("Sign out failed.");
      window.location.assign("/");
    } catch {
      setError("We could not sign you out. Try again.");
      setBusy(false);
    }
  }

  return (
    <View style={styles.page}>
      <View style={styles.shell}>
        <Text style={styles.eyebrow}>YOUR QURL SPACE</Text>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.subtitle}>
          {email ? "Signed in as " + email : "Your account keeps your QR studio connected."}
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ready to create</Text>
          <Text style={styles.cardCopy}>
            Your QR studio is available whenever you sign in. Keep your account secure by signing out on shared devices.
          </Text>
          <Pressable accessibilityRole="button" disabled={busy} onPress={signOut} style={styles.button}>
            <Text style={styles.buttonText}>{busy ? "Signing out…" : "Sign out"}</Text>
          </Pressable>
          {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: palette.canvas, flex: 1, paddingHorizontal: spacing.lg, paddingVertical: spacing.xl },
  shell: { alignSelf: "center", gap: spacing.lg, maxWidth: 980, width: "100%" },
  eyebrow: { color: palette.muted, fontSize: 12, fontWeight: "700", letterSpacing: 2 },
  title: { color: palette.ink, fontSize: 34, fontWeight: "800" },
  subtitle: { color: palette.muted, fontSize: 16, lineHeight: 24 },
  card: { backgroundColor: palette.panel, borderColor: palette.border, borderRadius: radii.md, borderWidth: 1, gap: spacing.md, padding: spacing.lg },
  cardTitle: { color: palette.ink, fontSize: 22, fontWeight: "700" },
  cardCopy: { color: palette.muted, fontSize: 16, lineHeight: 24 },
  button: { alignSelf: "flex-start", backgroundColor: palette.ink, borderRadius: radii.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  buttonText: { color: palette.surface, fontSize: 15, fontWeight: "700" },
  error: { color: palette.ink, fontSize: 14 },
});
