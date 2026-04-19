import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors } from "../../constants/theme";

const { width } = Dimensions.get("window");
const TAB_BAR_WIDTH = width - 40;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen
        name="home"
        options={{ title: "Home", tabBarIcon: "home" as any }}
      />
      <Tabs.Screen
        name="workout"
        options={{ title: "Workout", tabBarIcon: "barbell" as any }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: "Progress", tabBarIcon: "calendar" as any }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", tabBarIcon: "person" as any }}
      />
    </Tabs>
  );
}

function CustomTabBar({ state, descriptors, navigation }: any) {
  const translateX = useRef(new Animated.Value(0)).current;
  const tabWidth = TAB_BAR_WIDTH / state.routes.length;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: state.index * tabWidth,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
  }, [state.index, tabWidth, translateX]);

  return (
    <View style={styles.container}>
      <View style={styles.floatingBar}>
        <Animated.View
          style={[
            styles.slidingPill,
            {
              width: tabWidth - 10,
              transform: [{ translateX: translateX }],
            },
          ]}
        />

        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const iconName = options.tabBarIcon || "help-circle";

          return (
            <Pressable
              key={route.name}
              onPress={onPress}
              style={styles.tabItem}
            >
              <Ionicons
                name={isFocused ? iconName : (`${iconName}-outline` as any)}
                size={22}
                color={isFocused ? Colors.primary : Colors.textTertiary}
              />
              <Text style={[styles.label, isFocused && styles.activeLabel]}>
                {options.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 30 : 20,
    width: "100%",
    alignItems: "center",
  },
  floatingBar: {
    flexDirection: "row",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 30,
    height: 70,
    width: TAB_BAR_WIDTH,
    alignItems: "center",
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  slidingPill: {
    position: "absolute",
    height: 50,
    backgroundColor: Colors.primary + "15",
    borderRadius: 25,
    marginHorizontal: 5,
  },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 10, color: Colors.textTertiary, marginTop: 4 },
  activeLabel: { color: Colors.primary, fontWeight: "bold" },
});
