import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import GroceryItemModalScreen from "@/screens/GroceryItemModalScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { GroceryItem } from "@/lib/supabase";

export type RootStackParamList = {
  Main: undefined;
  GroceryItemModal: { item?: GroceryItem };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="GroceryItemModal"
        component={GroceryItemModalScreen}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}
