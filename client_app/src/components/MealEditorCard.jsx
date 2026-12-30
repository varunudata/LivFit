import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FOOD_BY_ID, FOOD_LIBRARY } from "../data/mockFoods";
import { buildFoodMap, computeMealTotals } from "../utils/dietCalculations";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../utils/theme";

/**
 * Editable meal slot card matching 10-DT02 and 11-1-DT03.
 */
export function MealEditorCard({
  title,
  items = [],
  foodLibrary = FOOD_LIBRARY,
  onChangeFood,
  onChangeQty,
  onAddFood,
}) {
  const [pickerItemId, setPickerItemId] = useState(null);
  const [search, setSearch] = useState("");
  const [busyKey, setBusyKey] = useState(null);
  const [saveError, setSaveError] = useState("");
  const isMountedRef = useRef(true);
  const foodMap = buildFoodMap(foodLibrary);
  const totals = computeMealTotals(items, foodMap);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const filteredFoods = foodLibrary.filter((f) =>
    f.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  async function runBusy(key, fn) {
    if (busyKey) return;
    setBusyKey(key);
    setSaveError("");
    try {
      await fn();
    } catch {
      if (isMountedRef.current) {
        setSaveError(
          "Could not save change. Check your connection and try again.",
        );
      }
    } finally {
      if (isMountedRef.current) {
        setBusyKey(null);
      }
    }
  }

  async function handleSelectFood(foodId) {
    const targetId = pickerItemId;
    setPickerItemId(null);
    setSearch("");
    if (targetId === "__NEW__") {
      await runBusy("add", () => onAddFood(foodId));
    } else if (targetId) {
      await runBusy(`${targetId}-food`, () => onChangeFood(targetId, foodId));
    }
  }

  return (
    <View
      style={[
        {
          marginBottom: 14,
          borderRadius: 16,
          padding: 16,
        },
        CARD_SURFACE,
        SHADOWS.card,
      ]}
    >
      <Text
        style={{
          marginBottom: 12,
          fontSize: 15,
          fontWeight: "800",
          color: COLORS.ink,
        }}
      >
        {title}
      </Text>

      {items.length === 0 ? (
        <Text style={{ marginBottom: 12, fontSize: 13, color: "#64748B" }}>
          No foods logged for {title.toLowerCase()} yet.
        </Text>
      ) : (
        items.map((item) => {
          const food =
            foodMap[item.foodItemId || item.foodId] || FOOD_BY_ID[item.foodId];
          const displayName = food?.name || item.customName || "Select food";
          return (
            <View
              key={item.id}
              style={{
                marginBottom: 10,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={Boolean(busyKey)}
                onPress={() => setPickerItemId(item.id)}
                accessibilityLabel={`Change food, currently ${displayName}`}
                style={{
                  flex: 1,
                  height: 44,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: COLORS.inputBorder,
                  backgroundColor: "#FFFFFF",
                  paddingHorizontal: 12,
                  opacity: busyKey && busyKey !== `${item.id}-food` ? 0.65 : 1,
                }}
              >
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    fontWeight: "500",
                    color: COLORS.ink,
                    marginRight: 6,
                  }}
                  numberOfLines={1}
                >
                  {displayName}
                </Text>
                {busyKey === `${item.id}-food` ? (
                  <ActivityIndicator size="small" color={COLORS.navy} />
                ) : (
                  <Ionicons name="caret-down" size={12} color="#334155" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={Boolean(busyKey)}
                onPress={() => runBusy(`${item.id}-dec`, () => onChangeQty(item.id, -1))}
                accessibilityLabel={`Decrease ${displayName} quantity`}
                style={{
                  width: 42,
                  height: 42,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 10,
                  backgroundColor: COLORS.mutedTile,
                  opacity: busyKey && busyKey !== `${item.id}-dec` ? 0.6 : 1,
                }}
              >
                {busyKey === `${item.id}-dec` ? (
                  <ActivityIndicator size="small" color={COLORS.ink} />
                ) : (
                  <Text style={{ fontSize: 20, fontWeight: "700", color: COLORS.ink }}>
                    −
                  </Text>
                )}
              </TouchableOpacity>

              <View style={{ minWidth: 26, alignItems: "center" }}>
                <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}>
                  {item.quantity}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={Boolean(busyKey)}
                onPress={() => runBusy(`${item.id}-inc`, () => onChangeQty(item.id, 1))}
                accessibilityLabel={`Increase ${displayName} quantity`}
                style={{
                  width: 42,
                  height: 42,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 10,
                  backgroundColor: COLORS.yellow,
                  opacity: busyKey && busyKey !== `${item.id}-inc` ? 0.6 : 1,
                }}
              >
                {busyKey === `${item.id}-inc` ? (
                  <ActivityIndicator size="small" color={COLORS.ink} />
                ) : (
                  <Text style={{ fontSize: 20, fontWeight: "700", color: COLORS.ink }}>
                    +
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })
      )}

      {items.length > 0 ? (
        <Text
          style={{
            marginBottom: 12,
            fontSize: 12,
            lineHeight: 18,
            color: "#475569",
          }}
        >
          {totals.kcal} kcal, protein {totals.protein} g, carbs {totals.carbs}{" "}
          g, fat {totals.fat} g, salt {totals.salt} g, fluid {totals.fluid} ml
        </Text>
      ) : null}

      {saveError ? (
        <View
          style={{
            marginBottom: 10,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: "#FECACA",
            backgroundColor: "#FEF2F2",
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: "#B91C1C" }}>
            {saveError}
          </Text>
        </View>
      ) : null}

      <TouchableOpacity
        activeOpacity={0.82}
        disabled={Boolean(busyKey)}
        onPress={() => setPickerItemId("__NEW__")}
        style={{
          height: 42,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          borderRadius: 10,
          borderWidth: 1.2,
          borderStyle: "dashed",
          borderColor: COLORS.navy,
          backgroundColor: "#FFFFFF",
          opacity: busyKey && busyKey !== "add" ? 0.6 : 1,
        }}
      >
        {busyKey === "add" ? (
          <>
            <ActivityIndicator size="small" color={COLORS.navy} />
            <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.navy }}>
              Adding food...
            </Text>
          </>
        ) : (
          <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.navy }}>
            + Add another food
          </Text>
        )}
      </TouchableOpacity>

      <Modal
        visible={Boolean(pickerItemId)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setPickerItemId(null);
          setSearch("");
        }}
      >
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(5, 7, 15, 0.5)",
            paddingHorizontal: 20,
          }}
        >
          <View
            style={[
              {
                maxHeight: "74%",
                width: "100%",
                borderRadius: 20,
                backgroundColor: "#FFFFFF",
                padding: 18,
              },
              SHADOWS.modal,
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: "800", color: COLORS.navy }}>
                Choose a food
              </Text>
              <Pressable
                onPress={() => {
                  setPickerItemId(null);
                  setSearch("");
                }}
                style={{ padding: 4 }}
              >
                <Ionicons name="close" size={22} color="#334155" />
              </Pressable>
            </View>

            <View
              style={{
                height: 44,
                flexDirection: "row",
                alignItems: "center",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                paddingHorizontal: 14,
                marginBottom: 10,
              }}
            >
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search food library..."
                placeholderTextColor="#94A3B8"
                accessibilityLabel="Search food library"
                style={[
                  {
                    flex: 1,
                    height: 42,
                    fontSize: 14,
                    color: COLORS.ink,
                  },
                  INPUT_STYLE,
                ]}
              />
              {search.length > 0 ? (
                <Pressable
                  onPress={() => setSearch("")}
                  accessibilityLabel="Clear food search"
                  style={{ paddingLeft: 6 }}
                >
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </Pressable>
              ) : null}
            </View>

            <FlatList
              data={filteredFoods}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => handleSelectFood(item.id)}
                  style={{
                    borderBottomWidth: 1,
                    borderBottomColor: "#F1F5F9",
                    paddingVertical: 12,
                  }}
                >
                  <Text
                    style={{ fontSize: 14, fontWeight: "700", color: COLORS.ink }}
                  >
                    {item.name}
                  </Text>
                  <Text style={{ marginTop: 2, fontSize: 12, color: "#64748B" }}>
                    {item.kcal} kcal · P {item.protein}g · C {item.carbs}g · F{" "}
                    {item.fat}g · Salt {item.salt}g · Fluid {item.fluid}ml
                  </Text>
                </Pressable>
              )}
              ListEmptyComponent={
                <Text
                  style={{
                    paddingVertical: 24,
                    textAlign: "center",
                    fontSize: 13,
                    color: "#64748B",
                  }}
                >
                  No matching foods found.
                </Text>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
