import { Redirect, Stack } from "expo-router";
import { useSession } from "@/features/auth/session-context";

export default function AuthLayout() {
  const { status } = useSession();

  if (status === "authenticated") return <Redirect href="/procurar" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="cadastro" options={{ animation: "fade" }} />
      <Stack.Screen name="login" options={{ animation: "fade" }} />
    </Stack>
  );
}
