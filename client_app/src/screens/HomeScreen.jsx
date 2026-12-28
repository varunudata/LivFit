import React from "react";
import { Text, View } from "react-native";

export function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-50 px-6">
      <View className="w-full max-w-sm items-center rounded-2xl border border-slate-200 bg-white p-8">
        <View className="mb-4 rounded-full bg-emerald-50 px-3 py-1">
          <Text className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Status: Running
          </Text>
        </View>
        <Text className="text-2xl font-bold text-slate-900">LivFit Mobile</Text>
        <Text className="mt-2 text-center text-sm leading-5 text-slate-600">
          Expo React Native project is initialised with JavaScript, React
          Navigation, NativeWind, Axios, Zod, and React Context.
        </Text>
      </View>
    </View>
  );
}
