import React from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, StatusBar } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useProducts } from "../../context/ProductContext"; // Ambil context produk

export default function HistoryRentsScreen() {
  const router = useRouter();
  const { products } = useProducts();

  // Simulasi riwayat penyewaan: Ambil 3 produk pertama sebagai contoh riwayat
  const historyProducts = products.slice(0, 3);

  const theme = { bg: "#F9FAFB", card: "white", text: "#111827", subText: "#6B7280", brandPrimary: "#49C5B6", border: "#E5E7EB" };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      
      {/* HEADER */}
      <View style={{ paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: "white", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center", marginRight: 16 }}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: "800", color: theme.text }}>History Rents</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {historyProducts.map((item: any, index: number) => {
          // Menentukan status acak untuk estetika simulasi
          const status = index === 0 ? "Ongoing" : "Completed";
          const statusColor = index === 0 ? "#F59E0B" : theme.brandPrimary; // Kuning / Hijau
          const statusBg = index === 0 ? "#FEF3C7" : "#D1FAE5";

          return (
            <TouchableOpacity 
              key={item.id || index}
              onPress={() => router.push(`/product/${item.id}`)}
              activeOpacity={0.8}
              style={{ backgroundColor: theme.card, borderRadius: 24, padding: 16, marginBottom: 16, flexDirection: "row", alignItems: "center", shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 }}
            >
              <Image source={{ uri: item.image }} style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: "#F3F4F6", marginRight: 16 }} />
              
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: theme.subText }}>20 Mei 2026</Text>
                  <View style={{ backgroundColor: statusBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: statusColor }}>{status}</Text>
                  </View>
                </View>
                
                <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: "700", color: theme.text, marginBottom: 4 }}>
                  {item.title}
                </Text>
                <Text style={{ fontSize: 14, fontWeight: "800", color: theme.brandDark }}>{item.price}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}