import React from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, StatusBar } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useProducts } from "../../context/ProductContext"; // Ambil context produk

export default function MyProductsScreen() {
  const router = useRouter();
  const { products } = useProducts();

  // Menyaring produk khusus yang diunggah oleh user (dari halaman Upload)
  const myUploadedProducts = products.filter((p: any) => p.isUploadedByUser === true);

  const theme = { bg: "#F9FAFB", text: "#111827", subText: "#6B7280", brandPrimary: "#49C5B6", border: "#E5E7EB" };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      
      {/* HEADER */}
      <View style={{ paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: "white", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center", marginRight: 16 }}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: "800", color: theme.text }}>My Products</Text>
      </View>

      {myUploadedProducts.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 30 }}>
          <Feather name="box" size={60} color="#D1D5DB" />
          <Text style={{ marginTop: 18, fontSize: 18, fontWeight: "700", color: theme.text }}>Belum Ada Produk</Text>
          <Text style={{ marginTop: 8, fontSize: 14, color: theme.subText, textAlign: "center", lineHeight: 22 }}>Anda belum mengunggah barang apapun. Mulai unggah di menu Upload!</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
            {myUploadedProducts.map((item: any) => (
              <TouchableOpacity 
                key={item.id} 
                onPress={() => router.push(`/product/${item.id}`)}
                activeOpacity={0.9} 
                style={{ width: "48%", backgroundColor: "white", borderRadius: 24, marginBottom: 18, overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 }}
              >
                <Image source={{ uri: item.image || item.allImages?.[0] }} style={{ width: "100%", height: 160, backgroundColor: "#F3F4F6" }} />
                <View style={{ position: "absolute", top: 10, left: 10, backgroundColor: theme.brandPrimary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                  <Text style={{ color: "white", fontSize: 10, fontWeight: "700" }}>Active</Text>
                </View>
                <View style={{ padding: 14 }}>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: theme.brandPrimary, marginBottom: 6 }}>{item.category}</Text>
                  <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: "700", color: theme.text, marginBottom: 10 }}>{item.title}</Text>
                  <Text style={{ fontSize: 16, fontWeight: "800", color: "#2D8B81" }}>{item.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}