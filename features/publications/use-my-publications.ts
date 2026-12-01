import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ApiError, toApiError } from "@/services/api/api-error";
import { listMyPublications } from "@/services/api/publications";
import { Publication } from "@/types/publication";

type MyPublicationsState =
  | { status: "loading" }
  | { status: "error"; error: ApiError }
  | { status: "success"; publications: Publication[] };

export function useMyPublications() {
  const [state, setState] = useState<MyPublicationsState>({
    status: "loading",
  });
  const lastRequest = useRef(0);

  const run = useCallback(async () => {
    lastRequest.current += 1;
    const requestId = lastRequest.current;

    try {
      const publications = await listMyPublications();

      if (requestId === lastRequest.current) {
        setState({ status: "success", publications });
      }
    } catch (error) {
      if (requestId === lastRequest.current) {
        setState({ status: "error", error: toApiError(error) });
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        void run();
      }, 0);

      return () => {
        clearTimeout(timer);
        lastRequest.current += 1;
      };
    }, [run]),
  );

  const reload = useCallback(() => {
    setState({ status: "loading" });
    void run();
  }, [run]);

  return { state, reload };
}
