import {
  Pressable,
  ScrollView,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { authFormStyles as form } from "@/styles/auth/auth-form.styles";
import { cadastroStyles as styles } from "@/styles/auth/screens/cadastro.styles";
import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Link, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Palette } from "@/constants/theme";
import { AuthInput } from "@/components/auth/auth-input";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { createUser } from "@/services/api/user";
import { ApiError, toApiError } from "@/services/api/api-error";
import { validateSignup } from "@/features/auth/validation";
import { ErrorModal } from "@/components/feedback/error-modal";
import { FeedbackToast } from "@/components/feedback/feedback-toast";

export default function CadastroScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  function showFeedBackMensage(message: string) {
    setToastMessage(message);

    setTimeout(() => {
      setToastMessage(null);
    }, 1200);
  }

  async function handleCreateUser() {
    if (isSubmitting) {
      return;
    }

    const validationError = validateSignup({
      name,
      email,
      password,
      passwordConfirmation,
    });

    if (validationError) {
      showFeedBackMensage(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      await createUser({ name: name.trim(), email: email.trim(), password });
      showFeedBackMensage("Usuário criado com sucesso");

      setTimeout(() => {
        router.replace("/login");
      }, 1200);
    } catch (createError) {
      setError(toApiError(createError));
      setIsSubmitting(false);
    }
  }

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/login");
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.screen}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={form.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <Animated.View entering={FadeIn.duration(300)}>
          <SafeAreaView edges={["top"]}>
            <View style={styles.topBar}>
              <Pressable
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
                hitSlop={12}
              >
                <Ionicons name="arrow-back" size={24} color={Palette.text} />
              </Pressable>
              <Text style={styles.logoText}>Achou!</Text>
            </View>
            <Text style={styles.title} accessibilityRole="header">
              Cadastro
            </Text>
          </SafeAreaView>
        </Animated.View>

        <Animated.View style={form.panel} entering={SlideInDown.duration(300)}>
          <AuthInput
            label="Nome completo"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="name"
          />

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
            autoComplete="new-password"
          />

          <AuthInput
            label="Confirmar senha"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            secureTextEntry
            autoComplete="new-password"
          />

          <Pressable
            style={[form.button, isSubmitting && form.buttonDisabled]}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            onPress={handleCreateUser}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={Palette.textOnDark} />
            ) : (
              <Text style={form.buttonText}>Cadastrar</Text>
            )}
          </Pressable>

          <Text style={form.footer}>
            Já possui uma conta?{" "}
            <Link href={"/login"} dismissTo style={form.footerLink}>
              Entrar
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
        title="Não foi possível cadastrar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => setError(null)}
      />
    </KeyboardAvoidingView>
  );
}
