import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { ActionSheetIOS, Alert, Platform } from "react-native";
import { VALID_IMAGE_TYPES } from "../constants/theme";

export const useImagePicker = () => {
  const [isPickerLoading, setIsPickerLoading] = useState(false);

  const validateImageFormat = (uri: string): boolean => {
    const ext = uri.split(".").pop()?.toLowerCase() ?? "";
    return VALID_IMAGE_TYPES.includes(ext);
  };

  const openCamera = async (): Promise<string | null> => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Camera Permission Required",
        "Please allow camera access in your device settings.",
      );
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return null;
    const uri = result.assets[0].uri;
    if (!validateImageFormat(uri)) {
      Alert.alert("Invalid Format", "Please use a JPG or PNG image.");
      return null;
    }
    return uri;
  };

  const openLibrary = async (): Promise<string | null> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo Library Permission Required",
        "Please allow photo access in your device settings.",
      );
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return null;
    const uri = result.assets[0].uri;
    if (!validateImageFormat(uri)) {
      Alert.alert("Invalid Format", "Please use a JPG or PNG image.");
      return null;
    }
    return uri;
  };

  const pickImage = (onPicked: (uri: string) => void) => {
    const options = ["Take Photo", "Choose from Library", "Cancel"];

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: 2 },
        async (index) => {
          setIsPickerLoading(true);
          try {
            let uri: string | null = null;
            if (index === 0) uri = await openCamera();
            if (index === 1) uri = await openLibrary();
            if (uri) onPicked(uri);
          } finally {
            setIsPickerLoading(false);
          }
        },
      );
    } else {
      Alert.alert("Profile Photo", "Choose an option", [
        {
          text: "Take Photo",
          onPress: async () => {
            setIsPickerLoading(true);
            const uri = await openCamera();
            setIsPickerLoading(false);
            if (uri) onPicked(uri);
          },
        },
        {
          text: "Choose from Library",
          onPress: async () => {
            setIsPickerLoading(true);
            const uri = await openLibrary();
            setIsPickerLoading(false);
            if (uri) onPicked(uri);
          },
        },
        { text: "Cancel", style: "cancel" },
      ]);
    }
  };

  return { pickImage, isPickerLoading };
};
