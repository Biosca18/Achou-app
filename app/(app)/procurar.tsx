import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ErrorModal } from "@/components/feedback/error-modal";
import { ApiError, toApiError } from "@/services/api/api-error";
import apiRequest from "@/services/api/client";
import { formatText } from "@/utils/format-text";

type Publication = {
  id?: string | number;
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  type?: "LOST" | "FOUND";
  imageUrl?: string;
  image?: string;
  photoPath?: string | null;
  createdAt?: string;
};

const filters = [
  { label: "Todas", value: "ALL" },
  { label: "Perdidos", value: "LOST" },
  { label: "Encontrados", value: "FOUND" },
];

export default function ProcurarScreen() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [showError, setShowError] = useState(false);

  const loadPublications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: "1",
        limit: "50",
      });

      if (search.trim()) params.set("search", search.trim());
      if (filter !== "ALL") params.set("type", filter);

      const data = await apiRequest<unknown>(
        `/publications?${params.toString()}`,
      );

      if (Array.isArray(data)) {
        setPublications(data as Publication[]);
      } else if (
        typeof data === "object" &&
        data !== null &&
        "data" in data &&
        Array.isArray(data.data)
      ) {
        setPublications(data.data as Publication[]);
      } else {
        setPublications([]);
      }
    } catch (loadError) {
      setError(toApiError(loadError));
      setShowError(true);
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        void loadPublications();
      }, 0);

      return () => clearTimeout(timer);
    }, [loadPublications]),
  );

  function openNewPublication() {
    router.push("/(app)/nova-publicacao" as never);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.eyebrow}>ACHOU · COMUNIDADE</Text>
              <Text style={styles.greeting}>Olá! 👋</Text>
              <Text style={styles.subtitle}>
                Vamos encontrar o que você procura?
              </Text>
            </View>

            <View style={styles.logo}>
              <Text style={styles.logoText}>A</Text>
            </View>
          </View>

          <View style={styles.introCard}>
            <View style={styles.introIcon}>
              <Text style={styles.introEmoji}>🔎</Text>
            </View>

            <View style={styles.introText}>
              <Text style={styles.introTitle}>Perdeu ou encontrou algo?</Text>
              <Text style={styles.introSubtitle}>
                Pesquise aqui e ajude um objeto a voltar para seu dono.
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Encontre um objeto</Text>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>

            <TextInput
              style={styles.searchInput}
              placeholder="Nome do objeto ou local..."
              placeholderTextColor="#8996A8"
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
              accessibilityLabel="Buscarpublicações por objeto ou local"
            />

            {search.length > 0 && (
              <Pressable
                onPress={() => setSearch("")}
                style={styles.clearButton}
                accessibilityLabel="Limpar busca"
              >
                <Text style={styles.clearText}>×</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Publicações</Text>
              <Text style={styles.sectionSubtitle}>
                Objetos perdidos e encontrados
              </Text>
            </View>

            <View style={styles.countBadge}>
              <Text style={styles.countText}>{publications.length}</Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filters}
          >
            {filters.map((item) => {
              const active = filter === item.value;

              return (
                <Pressable
                  key={item.value}
                  onPress={() => setFilter(item.value)}
                  style={[styles.filterButton, active && styles.filterActive]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="large" color="#087E8B" />
              <Text style={styles.stateTitle}>Buscando objetos...</Text>
              <Text style={styles.stateText}>
                Aguarde enquanto carregamos as publicações.
              </Text>
            </View>
          ) : error ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateEmoji}>📡</Text>
              <Text style={styles.stateTitle}>Não conseguimos conectar</Text>
              <Text style={styles.stateText}>{error.message}</Text>

              <Pressable style={styles.retryButton} onPress={loadPublications}>
                <Text style={styles.retryText}>Tentar novamente</Text>
              </Pressable>
            </View>
          ) : publications.length === 0 ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateEmoji}>🔎</Text>
              <Text style={styles.stateTitle}>Nenhum objeto encontrado</Text>
              <Text style={styles.stateText}>
                Tente outra busca ou volte mais tarde para conferir novas
                publicações.
              </Text>

              {search.length > 0 && (
                <Pressable
                  style={styles.retryButton}
                  onPress={() => setSearch("")}
                >
                  <Text style={styles.retryText}>Limpar busca</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={styles.list}>
              {publications.map((item, index) => {
                const imagePath = item.photoPath ?? item.imageUrl ?? item.image;
                const imageUri =
                  imagePath && /^https?:\/\//i.test(imagePath)
                    ? imagePath
                    : imagePath && process.env.EXPO_PUBLIC_API_URL
                      ? `${process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, "")}/${imagePath.replace(/^\/+/, "")}`
                      : undefined;
                const isFound = item.type === "FOUND";

                return (
                  <Pressable
                    key={String(item.id ?? index)}
                    style={styles.card}
                    accessibilityRole="button"
                    onPress={() => {
                      if (item.id != null) {
                        router.push({
                          pathname: "/(app)/publicacao/[id]",
                          params: { id: String(item.id) },
                        } as never);
                      }
                    }}
                  >
                    <View style={styles.imageFrame}>
                      {imageUri ? (
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.cardImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.imagePlaceholder}>
                          <Text style={styles.placeholderEmoji}>📦</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.cardBody}>
                      <View style={styles.cardTop}>
                        <Text style={styles.category} numberOfLines={1}>
                          {formatText(item.category)}
                        </Text>

                        <View
                          style={[
                            styles.statusDot,
                            isFound ? styles.foundDot : styles.lostDot,
                          ]}
                        />
                      </View>

                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {formatText(item.title)}
                      </Text>

                      <Text style={styles.cardDescription} numberOfLines={2}>
                        {formatText(item.description)}
                      </Text>

                      <View style={styles.locationRow}>
                        <Text style={styles.locationIcon}>📍</Text>
                        <Text style={styles.cardInfo} numberOfLines={1}>
                          {formatText(item.location)}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.typeBadge,
                          isFound ? styles.foundBadge : styles.lostBadge,
                        ]}
                      >
                        <Text
                          style={[
                            styles.typeText,
                            isFound ? styles.foundText : styles.lostText,
                          ]}
                        >
                          {isFound ? "Encontrado" : "Perdido"}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomBar}>
          <Pressable
            style={styles.navItem}
            onPress={() => router.replace("/(app)/procurar" as never)}
          >
            <Ionicons name="home" size={26} color="#087E8B" />
            <Text style={styles.navActive}>Início</Text>
          </Pressable>

          <Pressable
            style={styles.addButton}
            onPress={openNewPublication}
            accessibilityLabel="Criar nova publicação"
          >
            <Ionicons name="add" size={30} color="#FFFFFF" />
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => router.push("/minhas-publicacoes")}
          >
            <Ionicons name="person-outline" size={24} color="#8794A6" />
            <Text style={styles.navLabel}>Minhas</Text>
          </Pressable>
        </View>
      </View>

      <ErrorModal
        visible={error !== null && showError}
        title="Não foi possível carregar"
        message={error?.message ?? ""}
        action={error?.action}
        onClose={() => setShowError(false)}
        onRetry={() => {
          setShowError(false);
          void loadPublications();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  headerText: {
    flex: 1,
    paddingRight: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: "#087E8B",
    marginBottom: 8,
  },
  greeting: {
    fontSize: 29,
    fontWeight: "900",
    color: "#142640",
    letterSpacing: -0.7,
  },
  subtitle: {
    color: "#718096",
    fontSize: 13,
    marginTop: 5,
    lineHeight: 19,
  },
  logo: {
    height: 48,
    width: 48,
    borderRadius: 17,
    backgroundColor: "#087E8B",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#087E8B",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  logoText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 24,
  },
  introCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E4F4F4",
    borderRadius: 20,
    padding: 16,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: "#D6ECEC",
  },
  introIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  introEmoji: {
    fontSize: 23,
  },
  introText: {
    flex: 1,
  },
  introTitle: {
    color: "#153A4A",
    fontWeight: "800",
    fontSize: 14,
    marginBottom: 5,
  },
  introSubtitle: {
    color: "#567481",
    fontSize: 12,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#172A43",
    letterSpacing: -0.3,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E4EAF2",
    paddingHorizontal: 14,
    marginTop: 13,
    marginBottom: 27,
    height: 54,
  },
  searchIcon: {
    fontSize: 28,
    color: "#087E8B",
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: "#172A43",
    fontSize: 13,
    paddingVertical: 0,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F4F8",
  },
  clearText: {
    fontSize: 22,
    color: "#64748B",
    lineHeight: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionSubtitle: {
    color: "#8390A2",
    fontSize: 12,
    marginTop: 5,
  },
  countBadge: {
    minWidth: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: "#DFF1F1",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  countText: {
    color: "#087E8B",
    fontSize: 13,
    fontWeight: "900",
  },
  filters: {
    gap: 9,
    paddingBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 19,
    paddingVertical: 11,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4EAF2",
  },
  filterActive: {
    backgroundColor: "#12304D",
    borderColor: "#12304D",
  },
  filterText: {
    color: "#65748A",
    fontWeight: "700",
    fontSize: 12,
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  list: {
    gap: 13,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E8EDF4",
    shadowColor: "#243B53",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.045,
    shadowRadius: 8,
    elevation: 2,
  },
  imageFrame: {
    width: 100,
    height: 122,
    borderRadius: 13,
    overflow: "hidden",
    backgroundColor: "#EDF3F6",
  },
  cardImage: {
    width: "100%",
    height: "100%",
    minHeight: 122,
  },
  imagePlaceholder: {
    flex: 1,
    minHeight: 122,
    backgroundColor: "#E8F4F5",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderEmoji: {
    fontSize: 35,
  },
  cardBody: {
    flex: 1,
    paddingLeft: 12,
    paddingVertical: 3,
    justifyContent: "center",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  category: {
    color: "#718096",
    fontSize: 10,
    fontWeight: "700",
    flexShrink: 1,
    marginRight: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  foundDot: {
    backgroundColor: "#18A875",
  },
  lostDot: {
    backgroundColor: "#E6A23C",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#182C45",
    lineHeight: 20,
  },
  cardDescription: {
    fontSize: 11,
    color: "#78869A",
    lineHeight: 16,
    marginTop: 5,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 9,
  },
  locationIcon: {
    fontSize: 17,
    color: "#087E8B",
    marginRight: 4,
  },
  cardInfo: {
    flex: 1,
    color: "#65748A",
    fontSize: 10,
  },
  typeBadge: {
    alignSelf: "flex-start",
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 8,
  },
  foundBadge: {
    backgroundColor: "#E5F7EE",
  },
  lostBadge: {
    backgroundColor: "#FFF2DF",
  },
  typeText: {
    fontSize: 10,
    fontWeight: "800",
  },
  foundText: {
    color: "#14865B",
  },
  lostText: {
    color: "#B97713",
  },
  stateCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 30,
    marginTop: 2,
    borderWidth: 1,
    borderColor: "#E8EDF4",
  },
  stateEmoji: {
    fontSize: 36,
    marginBottom: 12,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#172A43",
    textAlign: "center",
    marginTop: 12,
  },
  stateText: {
    color: "#7B8799",
    textAlign: "center",
    lineHeight: 20,
    fontSize: 12,
    marginTop: 8,
  },
  retryButton: {
    backgroundColor: "#087E8B",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 18,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
  },
  bottomBar: {
    height: 72,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8EDF4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 20,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 65,
    gap: 3,
  },
  navActive: {
    color: "#087E8B",
    fontWeight: "900",
    fontSize: 10,
  },
  navLabel: {
    color: "#8794A6",
    fontSize: 10,
  },
  addButton: {
    width: 53,
    height: 53,
    backgroundColor: "#087E8B",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    borderWidth: 4,
    borderColor: "#F4F7FB",
    elevation: 4,
  },
});
