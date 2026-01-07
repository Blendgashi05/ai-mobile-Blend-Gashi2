import React from "react";
import { Pressable } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { HeaderButton } from "@react-navigation/elements";

import GroceryListScreen from "@/screens/GroceryListScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export type GroceryStackParamList = {
  GroceryList: undefined;
};

const Stack = createNativeStackNavigator<GroceryStackParamList>();

function AddButton() {
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <HeaderButton
      onPress={() => navigation.navigate("GroceryItemModal", {})}
      pressColor="transparent"
      pressOpacity={0.7}
    >
      <Feather name="plus" size={24} color="#10B981" />
    </HeaderButton>
  );
}

export default function GroceryStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="GroceryList"
        component={GroceryListScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Grocery List" />,
          headerRight: () => <AddButton />,
        }}
      />
    </Stack.Navigator>
  );
}
