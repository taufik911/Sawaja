import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, StatusBar, ActivityIndicator, Alert } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useProducts } from "../../../context/ProductContext"; 

export default function RentDetailScreen() {
  const { id } = useLocalSearchParams(); 
  const router = useRouter();
  const { products } = useProducts();

  const [transaction, setTransaction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const theme = { bg: "#F9FAFB", card: "white", text: "#111827", subText: "#6B7280", border: "#E5E7EB", brandPrimary: "#49C5B6", brandDark: "#2D8B81", badgeBg: "#EEFDFB", inputBg: "#F3F4F6" };

  useEffect(() => {
    fetchTransactionDetails();
  }, [id]);

  const fetchTransactionDetails = async () => {
    try {
      const historyJson = await AsyncStorage.getItem("@historyRents");
      if (historyJson) {
        const history = JSON.parse(historyJson);
        const foundTx = history.find((t: any) => String(t.transactionId) === String(id));
        setTransaction(foundTx);
      }
    } catch (error) { console.error(error); } 
    finally { setIsLoading(false); }
  };

  if (isLoading || !transaction) return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><ActivityIndicator size="large" color={theme.brandPrimary} /></View>;

  const productInfo = products.find((p: any) => String(p.id) === String(transaction.productId)) || {};
  const ownerName = typeof productInfo.owner === 'object' ? productInfo.owner?.name : (productInfo.owner || "Owner Sewaja");

  // --- LOGIKA DENDA KETERLAMBATAN ---
  const today = new Date();
  const endDateObj = new Date(transaction.endDateIso);
  const isLate = today > endDateObj && transaction.status !== "Completed";
  
  // Denda 10% jika terlambat bayar / kembali
  const penaltyFee = isLate ? Math.round(transaction.sisaTagihan * 0.1) : 0; 
  const totalHarusDibayar = transaction.sisaTagihan + penaltyFee;

  // --- FUNGSI TAMBAH HARI (Hanya jika belum di-ACC) ---
  const handleAddDay = async () => {
    setIsProcessing(true);
    try {
      const historyJson = await AsyncStorage.getItem("@historyRents");
      let history = JSON.parse(historyJson!);
      let txIndex = history.findIndex((t: any) => String(t.transactionId) === String(id));

      // Update Durasi & Sisa Tagihan (Asumsi harga sewa harian = grandTotal / duration)
      const dailyPrice = transaction.grandTotal / transaction.duration;
      history[txIndex].duration += 1;
      history[txIndex].grandTotal += dailyPrice;
      history[txIndex].sisaTagihan += dailyPrice; // DP sudah dibayar, tambah hari masuk ke sisa tagihan

      // Update End Date
      const newEndD = new Date(history[txIndex].endDateIso);
      newEndD.setDate(newEndD.getDate() + 1);
      history[txIndex].endDateIso = newEndD.toISOString();
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
      history[txIndex].endDate = `${newEndD.getDate()} ${monthNames[newEndD.getMonth()]} ${newEndD.getFullYear()}`;

      await AsyncStorage.setItem("@historyRents", JSON.stringify(history));
      setTransaction(history[txIndex]);
      Alert.alert("Berhasil", "Durasi sewa berhasil ditambah 1 hari.");
    } catch (error) { Alert.alert("Gagal", "Sistem sibuk."); }
    setIsProcessing(false);
  };

  // --- FUNGSI PELUNASAN ---
  const handlePelunasan = async () => {
    setIsProcessing(true);
    try {
      const historyJson = await AsyncStorage.getItem("@historyRents");
      let history = JSON.parse(historyJson!);
      let txIndex = history.findIndex((t: any) => String(t.transactionId) === String(id));

      history[txIndex].status = "Completed";
      history[txIndex].sisaTagihan = 0; // Lunas

      await AsyncStorage.setItem("@historyRents", JSON.stringify(history));
      setTransaction(history[txIndex]);
      Alert.alert("Pelunasan Berhasil! 🎉", "Terima kasih telah menyewa.");
    } catch (error) { Alert.alert("Error"); }
    setIsProcessing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="white" translucent={true} />
      
      <View style={{ paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: "white", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: theme.inputBg, justifyContent: "center", alignItems: "center", marginRight: 16 }}><Ionicons name="arrow-back" size={22} color={theme.text} /></TouchableOpacity>
        <Text style={{ fontSize: 22, fontWeight: "800", color: theme.text }}>Resi Penyewaan</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* STATUS PESANAN */}
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: theme.subText }}>Status</Text>
            <View style={{ backgroundColor: transaction.status === "Pending" ? "#FEF3C7" : theme.badgeBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: "800", color: transaction.status === "Pending" ? "#D97706" : theme.brandPrimary }}>
                {transaction.status === "Pending" ? "MENUNGGU ACC" : transaction.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: theme.border, marginBottom: 12 }} />
          <Text style={{ fontSize: 12, color: theme.subText }}>No. Transaksi: <Text style={{ fontWeight: "700", color: theme.text }}>{transaction.transactionId}</Text></Text>
        </View>

        {/* BARANG DISEWA & TAMBAH HARI */}
        <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text, marginBottom: 12, marginLeft: 4 }}>Barang</Text>
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 16, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: "row" }}>
            <Image source={{ uri: transaction.image }} style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: theme.inputBg, marginRight: 16 }} />
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text numberOfLines={2} style={{ fontSize: 16, fontWeight: "700", color: theme.text, marginBottom: 8 }}>{transaction.title}</Text>
              
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 13, color: theme.subText }}>Durasi: {transaction.duration} Hari</Text>
                
                {/* TOMBOL TAMBAH HARI (Hanya Muncul jika Pending) */}
                {transaction.status === "Pending" && (
                  <TouchableOpacity onPress={handleAddDay} disabled={isProcessing} style={{ backgroundColor: theme.badgeBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: theme.brandPrimary }}>
                    <Text style={{ fontSize: 11, fontWeight: "800", color: theme.brandDark }}>+ Tambah Hari</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={{ fontSize: 13, color: theme.subText, marginTop: 4 }}>Pengembalian: <Text style={{ fontWeight: "700", color: theme.text }}>{transaction.endDate}</Text></Text>
            </View>
          </View>
        </View>

        {/* RINCIAN PEMBAYARAN & DENDA */}
        <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text, marginBottom: 12, marginLeft: 4 }}>Pembayaran & Pelunasan</Text>
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
            <Text style={{ color: theme.subText, fontSize: 14 }}>Total Transaksi</Text>
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: "600" }}>Rp {transaction.grandTotal.toLocaleString("id-ID")}</Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
            <Text style={{ color: theme.subText, fontSize: 14 }}>DP Awal (Sudah Bayar)</Text>
            <Text style={{ color: "#10B981", fontSize: 14, fontWeight: "700" }}>- Rp {transaction.dpPaid.toLocaleString("id-ID")}</Text>
          </View>

          {/* DENDA MUNCUL JIKA TELAT */}
          {isLate && transaction.status !== "Completed" && (
            <View style={{ backgroundColor: "#FEE2E2", padding: 12, borderRadius: 12, flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
              <View>
                <Text style={{ color: "#B91C1C", fontSize: 14, fontWeight: "700" }}>Denda Keterlambatan (10%)</Text>
                <Text style={{ color: "#B91C1C", fontSize: 11, marginTop: 2 }}>Melewati batas {transaction.endDate}</Text>
              </View>
              <Text style={{ color: "#B91C1C", fontSize: 14, fontWeight: "800" }}>+ Rp {penaltyFee.toLocaleString("id-ID")}</Text>
            </View>
          )}
          
          <View style={{ height: 1, backgroundColor: theme.border, marginBottom: 16, borderStyle: "dashed", borderWidth: 1, borderColor: theme.border }} />
          
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <Text style={{ color: theme.text, fontSize: 16, fontWeight: "800" }}>Sisa Harus Dibayar</Text>
            <Text style={{ color: transaction.status === "Completed" ? "#10B981" : theme.brandPrimary, fontSize: 18, fontWeight: "900" }}>
              {transaction.status === "Completed" ? "LUNAS" : `Rp ${totalHarusDibayar.toLocaleString("id-ID")}`}
            </Text>
          </View>

          {/* TOMBOL PELUNASAN */}
          {transaction.status !== "Completed" && (
            <TouchableOpacity onPress={handlePelunasan} disabled={isProcessing} style={{ backgroundColor: theme.brandPrimary, height: 50, borderRadius: 16, justifyContent: "center", alignItems: "center", flexDirection: "row" }}>
              <Ionicons name="wallet" size={20} color="white" style={{ marginRight: 8 }} />
              <Text style={{ color: "white", fontSize: 15, fontWeight: "800" }}>Bayar Pelunasan</Text>
            </TouchableOpacity>
          )}

        </View>

      </ScrollView>
    </View>
  );
}