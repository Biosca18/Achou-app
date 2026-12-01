import { Pressable, Text, View } from "react-native";
import { myPublicationCardStyles as styles } from "@/styles/publications/my-publication-card.styles";
import { Publication } from "@/types/publication";
import { formatDateOnly } from "@/utils/format-date";
import { formatText } from "@/utils/format-text";

type MyPublicationCardProps = {
  publication: Publication;
  onPress: () => void;
  onEdit?: () => void;
};

export function MyPublicationCard({
  publication,
  onPress,
  onEdit,
}: MyPublicationCardProps) {
  const isFound = publication.type === "FOUND";
  const isResolved = publication.status === "RESOLVED";
  const typeLabel = isFound ? "Encontrado" : "Perdido";

  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${typeLabel}: ${formatText(publication.title)}. Toque para abrir.`}
    >
      <View style={styles.badges}>
        <View
          style={[styles.badge, isFound ? styles.foundBadge : styles.lostBadge]}
        >
          <Text
            style={[
              styles.badgeText,
              isFound ? styles.foundText : styles.lostText,
            ]}
          >
            {typeLabel}
          </Text>
        </View>

        {isResolved && (
          <View style={[styles.badge, styles.resolvedBadge]}>
            <Text style={[styles.badgeText, styles.resolvedText]}>
              Resolvida
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {formatText(publication.title)}
      </Text>
      <Text style={styles.info} numberOfLines={1}>
        {formatText(publication.category)} - {formatText(publication.location)}
      </Text>
      <Text style={styles.date}>
        Data: {formatDateOnly(publication.occurredAt)}
      </Text>

      {onEdit && !isResolved && (
        <Pressable
          style={styles.editButton}
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${formatText(publication.title)}`}
        >
          <Text style={styles.editText}>Editar</Text>
        </Pressable>
      )}
    </Pressable>
  );
}
