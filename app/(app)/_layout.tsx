import { Redirect, Stack } from "expo-router";
import { LoadingScreen } from "@/components/feedback/loading-screen";
import { useSession } from "@/features/auth/session-context";

export default function AppLayout() {
  const { status } = useSession();

  if (status === "loading") return <LoadingScreen />;
  if (status === "unauthenticated") return <Redirect href="/login" />;

  return (
    <Stack>
      <Stack.Screen name="procurar" options={{ headerShown: false }} />
      <Stack.Screen name="nova-publicacao" options={{ headerShown: false }} />
      <Stack.Screen name="publicacao/[id]" options={{ headerShown: false }} />
      <Stack.Screen
        name="minhas-publicacoes"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="editar-publicacao/[id]"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
