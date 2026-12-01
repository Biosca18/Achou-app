import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { loginStyles as styles } from "@/styles/auth/screens/login.styles";
import { authFormStyles as form } from "@/styles/auth/auth-form.styles";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthInput } from "@/components/auth/auth-input";
import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { Palette } from "@/constants/theme";
import { ErrorModal } from "@/components/feedback/error-modal";
import { FeedbackToast } from "@/components/feedback/feedback-toast";
import { useSession } from "@/features/auth/session-context";
import { validateLogin } from "@/features/auth/validation";
import { login } from "@/services/api/auth";
import { ApiError, toApiError } from "@/services/api/api-error";

export default function LoginScreen() {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  function showFeedBackMensage(message: string) {
    setToastMessage(message);

    setTimeout(() => {
      setToastMessage(null);
    }, 1200);
  }

  async function handleLogin() {
    if (isSubmitting) {
      return;
    }

    const validationError = validateLogin({ email, password });

    if (validationError) {
      showFeedBackMensage(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const { token, user } = await login({ email: email.trim(), password });
      await signIn(token, user);
    } catch (loginError) {
      setError(toApiError(loginError));
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.screen}
    >
      <StatusBar style="light" />

      <Animated.View entering={FadeIn.duration(300)}>
        <SafeAreaView edges={["top"]} style={styles.header}>
          <View>
            <Text style={styles.title}>Bem-vindo!</Text>
            <Text style={styles.subtitle}>Encontre o que você perdeu</Text>
          </View>
          <View style={styles.logo}>
            <Text style={styles.logoText}>Achou!</Text>
          </View>
        </SafeAreaView>
      </Animated.View>

      <ScrollView
        contentContainerStyle={form.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={form.panel} entering={SlideInDown.duration(300)}>
          <AuthInput
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <AuthInput
            label="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            onSubmitEditing={handleLogin}
          />

          <Pressable
            style={[form.button, isSubmitting && form.buttonDisabled]}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            onPress={handleLogin}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={Palette.textOnDark} />
            ) : (
              <Text style={form.buttonText}>Entrar</Text>
            )}
          </Pressable>

          <Text style={form.footer}>
            Não possui uma conta?{" "}
            <Link href="/cadastro" style={form.footerLink}>
              Cadastre-se
            </Link>
          </Text>
        </Animated.View>
      </ScrollView>

      <FeedbackToast
        visible={toastMessage !== null}
        message={toastMessage ?? ""}
      />

      <ErrorModal
        visible={error !== null}
        title="Não foi possível entrar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => setError(null)}
      />
    </KeyboardAvoidingView>
  );
}
