import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors as COLORS } from "../../constants/theme";
import { getInitials } from "../../lib/utils";

interface ProfileAvatarProps {
  name: string;
  imageUri: string | null;
  size?: number;
  editable?: boolean;
  isLoading?: boolean;
  onPress?: () => void;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  name,
  imageUri,
  size = 88,
  editable = false,
  isLoading = false,
  onPress,
}) => {
  const initials = getInitials(name);
  const badgeSize = size * 0.28;

  const AvatarInner = () => {
    if (isLoading) {
      return (
        <View
          style={[
            styles.fallback,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <ActivityIndicator color={COLORS.primary} />
        </View>
      );
    }
    if (imageUri) {
      return (
        <Image
          source={{ uri: imageUri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      );
    }
    return (
      <View
        style={[
          styles.fallback,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        <Text style={[styles.initials, { fontSize: size * 0.34 }]}>
          {initials}
        </Text>
      </View>
    );
  };

  return (
    <TouchableOpacity
      onPress={editable ? onPress : undefined}
      activeOpacity={editable ? 0.8 : 1}
      disabled={!editable || isLoading}
      style={[
        styles.wrapper,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <AvatarInner />
      {editable && !isLoading && (
        <View
          style={[
            styles.editBadge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              bottom: 0,
              right: 0,
            },
          ]}
        >
          <Ionicons
            name="camera"
            size={badgeSize * 0.52}
            color={COLORS.background}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: "visible",
    borderWidth: 2,
    borderColor: COLORS.border,
    position: "relative",
  },
  fallback: {
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  initials: {
    color: COLORS.accentGlow,
    fontWeight: "700",
    letterSpacing: 1,
  },
  editBadge: {
    position: "absolute",
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.background,
  },
});
