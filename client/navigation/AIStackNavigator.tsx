import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AIInsightsScreen from "@/screens/AIInsightsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type AIStackParamList = {
  AIInsights: undefined;
};

const Stack = createNativeStackNavigator<AIStackParamList>();

export default function AIStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="AIInsights"
        component={AIInsightsScreen}
        options={{
          headerTitle: "AI Assistant",
        }}
      />
    </Stack.Navigator>
  );
}
