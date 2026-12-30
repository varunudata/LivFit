import React from "react";
import { Text, View } from "react-native";
import { CARD_SURFACE, COLORS, SHADOWS } from "../utils/theme";

/**
 * Navy-header rounded table card matching 12-DT04, 13-DT05, 18-WB07, 19-WB08.
 */
export function DataTableCard({
  title,
  columns,
  rows = [],
  footerRow = null,
  emptyText = "No records for this period.",
}) {
  return (
    <View
      style={[
        {
          marginTop: 16,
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
          fontSize: 16,
          fontWeight: "800",
          color: COLORS.ink,
        }}
      >
        {title}
      </Text>

      <View
        style={{
          overflow: "hidden",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: COLORS.cardBorder,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            backgroundColor: COLORS.navy,
            paddingHorizontal: 14,
            paddingVertical: 11,
          }}
        >
          {columns.map((col) => (
            <Text
              key={col.key}
              style={{
                flex: col.flex ?? 1,
                fontSize: 13,
                fontWeight: "700",
                color: "#FFFFFF",
                textAlign: col.align === "right" ? "right" : "left",
              }}
            >
              {col.label}
            </Text>
          ))}
        </View>

        {rows.length === 0 ? (
          <View style={{ paddingVertical: 22 }}>
            <Text
              style={{
                textAlign: "center",
                fontSize: 13,
                color: "#64748B",
              }}
            >
              {emptyText}
            </Text>
          </View>
        ) : (
          rows.map((row, idx) => (
            <View
              key={row.id || idx}
              style={{
                flexDirection: "row",
                paddingHorizontal: 14,
                paddingVertical: 11,
                backgroundColor: idx % 2 === 1 ? "#F4F7FE" : "#FFFFFF",
              }}
            >
              {columns.map((col) => (
                <Text
                  key={col.key}
                  numberOfLines={2}
                  style={{
                    flex: col.flex ?? 1,
                    paddingRight: col.align === "right" ? 0 : 8,
                    fontSize: 13,
                    color: COLORS.slate,
                    fontWeight: col.align === "right" ? "600" : "400",
                    textAlign: col.align === "right" ? "right" : "left",
                  }}
                >
                  {String(row[col.key] ?? "")}
                </Text>
              ))}
            </View>
          ))
        )}

        {footerRow ? (
          <View
            style={{
              flexDirection: "row",
              borderTopWidth: 1,
              borderTopColor: "#E2E8F0",
              backgroundColor: "#FFFFFF",
              paddingHorizontal: 14,
              paddingVertical: 11,
            }}
          >
            {columns.map((col) => (
              <Text
                key={col.key}
                style={{
                  flex: col.flex ?? 1,
                  fontSize: 13,
                  fontWeight: "800",
                  color: COLORS.ink,
                  textAlign: col.align === "right" ? "right" : "left",
                }}
              >
                {String(footerRow[col.key] ?? "")}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}
