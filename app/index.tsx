import { Redirect } from "expo-router";
import { LoadingScreen } from "@/components/feedback/loading-screen";
import { useSession } from "@/features/auth/session-context";

export default function App() {
  const { status } = useSession();

  if (status === "loading") {
    return <LoadingScreen />;
  }

  return (
    <Redirect href={status === "authenticated" ? "/procurar" : "/login"} />
  );
}
