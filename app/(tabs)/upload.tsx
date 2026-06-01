import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useProducts } from "../../context/ProductContext";

const CATEGORIES = [
  "Photography",
  "Tools",
  "Electronics",
  "Books",
  "Sports",
  "Fashion",
  "Vehicles",
  "Real Estate",
];

type SpecType = {
  label: string;
  value: string;
};

export default function UploadScreen() {
  const { addProduct } = useProducts();

  // States Form
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [locationCity, setLocationCity] = useState("");
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<string[]>([]);
  const [specs, setSpecs] = useState<SpecType[]>([{ label: "", value: "" }]);
  const [rentalTerms, setRentalTerms] = useState<string[]>([""]);

  // --- TEMA WARNA SEWAJA ---
  const theme = {
    bg: "#F9FAFB",
    card: "white",
    text: "#111827",
    subText: "#6B7280",
    border: "#E5E7EB",
    brandDark: "#2D8B81",
    brandPrimary: "#49C5B6",
    badgeBg: "#EEFDFB",
    inputBg: "#F9FAFB",
  };

  // --- FUNGSI-FUNGSI ---
  const pickMedia = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Akses Ditolak", "Kami membutuhkan izin ke galeri untuk mengunggah media.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uris = result.assets.map((asset) => asset.uri);
      setMediaFiles([...mediaFiles, ...uris]);
    }
  };

  const removeMedia = (index: number) => {
    setMediaFiles(mediaFiles.filter((_, i) => i !== index));
  };

  const getLocation = async () => {
    setIsLoadingLocation(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Akses Ditolak", "Izin lokasi tidak diberikan.");
      setIsLoadingLocation(false);
      return;
    }

    try {
      const locationData = await Location.getCurrentPositionAsync({});
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: locationData.coords.latitude,
        longitude: locationData.coords.longitude,
      });

      if (reverseGeocode.length > 0) {
        const address = reverseGeocode[0];
        let rawCity = address.subregion || address.city || address.region || "Unknown City";
        const cleanCity = rawCity.replace(/kecamatan\s+/i, "").trim();
        setLocationCity(cleanCity);
      }
    } catch (error) {
      Alert.alert("Error", "Gagal mendapatkan lokasi.");
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleAddSpec = () => setSpecs([...specs, { label: "", value: "" }]);
  const handleSpecChange = (index: number, fields: keyof SpecType, text: string) => {
    const updatedSpecs = [...specs];
    updatedSpecs[index][fields] = text;
    setSpecs(updatedSpecs);
  };
  const handleRemoveSpec = (index: number) => setSpecs(specs.filter((_, i) => i !== index));

  const handleAddTerm = () => setRentalTerms([...rentalTerms, ""]);
  const handleTermChange = (index: number, text: string) => {
    const updatedTerms = [...rentalTerms];
    updatedTerms[index] = text;
    setRentalTerms(updatedTerms);
  };
  const handleRemoveTerm = (index: number) => setRentalTerms(rentalTerms.filter((_, i) => i !== index));

  const handlePublish = () => {
    if (!title || !price || !locationCity || mediaFiles.length === 0) {
      Alert.alert("Data Belum Lengkap", "Harap isi semua kolom wajib dan unggah minimal 1 foto/video.");
      return;
    }

    const validSpecs = specs.filter((s) => s.label.trim() !== "" && s.value.trim() !== "");
    const validTerms = rentalTerms.filter((t) => t.trim() !== "");

    const newProduct = {
      id: Date.now().toString() as unknown as number, 
      title,
      category: selectedCategory,
      price: `Rp ${parseInt(price).toLocaleString("id-ID")}/day`,
      image: mediaFiles[0], 
      allImages: mediaFiles, 
      rating: 5,
      reviewCount: 0,
      location: locationCity,
      description,
      owner: {
        name: "You (Owner)",
        role: "Verified Renter",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
      },
      isUploadedByUser: true,
      specs: validSpecs,
      rentalTerms: validTerms,
    };

    addProduct(newProduct);

    Alert.alert("Berhasil!", "Barang kamu berhasil di-publish untuk disewakan.", [
      { text: "OK", onPress: () => router.replace("/(tabs)") }, 
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, backgroundColor: theme.bg }}>
      
      {/* HEADER (Gaya Home Page) */}
      <View style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20, backgroundColor: "white", flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: theme.brandDark }}>Upload Item</Text>
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: theme.badgeBg, justifyContent: "center", alignItems: "center" }}>
          <Ionicons name="cloud-upload-outline" size={22} color={theme.brandDark} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        
        {/* CARD 1: MEDIA UPLOAD */}
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <Ionicons name="images" size={20} color={theme.brandPrimary} style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>Foto & Video Barang</Text>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row" }}>
            <TouchableOpacity onPress={pickMedia} style={{ width: 100, height: 100, borderRadius: 16, borderStyle: "dashed", borderWidth: 2, borderColor: theme.brandPrimary, backgroundColor: theme.badgeBg, justifyContent: "center", alignItems: "center", marginRight: 12 }}>
              <Ionicons name="camera-outline" size={32} color={theme.brandDark} />
              <Text style={{ fontSize: 12, color: theme.brandDark, fontWeight: "700", marginTop: 6 }}>Add Media</Text>
            </TouchableOpacity>

            {mediaFiles.map((uri, index) => (
              <View key={index} style={{ width: 100, height: 100, marginRight: 12, position: "relative" }}>
                <Image source={{ uri }} style={{ width: "100%", height: "100%", borderRadius: 16 }} />
                <TouchableOpacity onPress={() => removeMedia(index)} style={{ position: "absolute", top: 4, right: 4, backgroundColor: "rgba(239, 68, 68, 0.9)", borderRadius: 12, padding: 4 }}>
                  <Ionicons name="close" size={16} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* CARD 2: INFORMASI UTAMA */}
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <Ionicons name="information-circle" size={20} color={theme.brandPrimary} style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>Informasi Utama</Text>
          </View>

          {/* TITLE */}
          <Text style={{ fontSize: 13, fontWeight: "700", color: theme.subText, marginBottom: 8, marginLeft: 4 }}>Nama Barang</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder="Cth: Kamera Sony Alpha 7 IV" placeholderTextColor="#9CA3AF" style={{ backgroundColor: theme.inputBg, borderRadius: 16, paddingHorizontal: 16, height: 56, color: theme.text, borderWidth: 1, borderColor: theme.border, marginBottom: 16, fontSize: 15 }} />

          {/* CATEGORY */}
          <Text style={{ fontSize: 13, fontWeight: "700", color: theme.subText, marginBottom: 8, marginLeft: 4 }}>Kategori</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ marginBottom: 16 }}>
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <TouchableOpacity key={cat} onPress={() => setSelectedCategory(cat)} style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, backgroundColor: isActive ? theme.brandPrimary : theme.inputBg, marginRight: 10, borderWidth: 1, borderColor: isActive ? theme.brandPrimary : theme.border }}>
                  <Text style={{ color: isActive ? "white" : theme.subText, fontWeight: "600" }}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* PRICE */}
          <Text style={{ fontSize: 13, fontWeight: "700", color: theme.subText, marginBottom: 8, marginLeft: 4 }}>Harga Sewa per Hari (Rp)</Text>
          <TextInput value={price} onChangeText={setPrice} keyboardType="number-pad" placeholder="Cth: 150000" placeholderTextColor="#9CA3AF" style={{ backgroundColor: theme.inputBg, borderRadius: 16, paddingHorizontal: 16, height: 56, color: theme.text, borderWidth: 1, borderColor: theme.border, fontSize: 15 }} />
        </View>

        {/* CARD 3: LOKASI & DESKRIPSI */}
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <Ionicons name="map" size={20} color={theme.brandPrimary} style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>Lokasi & Deskripsi</Text>
          </View>

          {/* LOCATION */}
          <Text style={{ fontSize: 13, fontWeight: "700", color: theme.subText, marginBottom: 8, marginLeft: 4 }}>Kota Lokasi Barang</Text>
          <View style={{ flexDirection: "row", marginBottom: 16 }}>
            <TextInput value={locationCity} onChangeText={setLocationCity} placeholder="Ketik atau deteksi lokasi..." placeholderTextColor="#9CA3AF" style={{ flex: 1, backgroundColor: theme.inputBg, borderRadius: 16, paddingHorizontal: 16, height: 56, color: theme.text, borderWidth: 1, borderColor: theme.border, marginRight: 10, fontSize: 15 }} />
            <TouchableOpacity onPress={getLocation} disabled={isLoadingLocation} style={{ width: 56, height: 56, backgroundColor: theme.badgeBg, borderRadius: 16, justifyContent: "center", alignItems: "center" }}>
              <Ionicons name={isLoadingLocation ? "sync" : "location"} size={24} color={theme.brandDark} />
            </TouchableOpacity>
          </View>

          {/* DESCRIPTION */}
          <Text style={{ fontSize: 13, fontWeight: "700", color: theme.subText, marginBottom: 8, marginLeft: 4 }}>Deskripsi Kondisi & Kelengkapan</Text>
          <TextInput value={description} onChangeText={setDescription} multiline numberOfLines={4} placeholder="Ceritakan kondisi barang, aksesoris yang didapat, dll..." placeholderTextColor="#9CA3AF" style={{ backgroundColor: theme.inputBg, borderRadius: 16, padding: 16, color: theme.text, borderWidth: 1, borderColor: theme.border, minHeight: 100, textAlignVertical: "top", fontSize: 15 }} />
        </View>

        {/* CARD 4: FITUR & ATURAN SEWA */}
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 }}>
          
          {/* FITUR / SPECS */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="list" size={20} color={theme.brandPrimary} style={{ marginRight: 8 }} />
              <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>Spesifikasi</Text>
            </View>
            <TouchableOpacity onPress={handleAddSpec} style={{ flexDirection: "row", alignItems: "center", backgroundColor: theme.badgeBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
              <Ionicons name="add" size={16} color={theme.brandDark} />
              <Text style={{ color: theme.brandDark, fontWeight: "700", marginLeft: 4, fontSize: 12 }}>Add</Text>
            </TouchableOpacity>
          </View>

          {specs.map((spec, index) => (
            <View key={index} style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
              <TextInput value={spec.label} onChangeText={(text) => handleSpecChange(index, "label", text)} placeholder="Label (cth: Resolusi)" placeholderTextColor="#9CA3AF" style={{ flex: 1, backgroundColor: theme.inputBg, borderRadius: 12, paddingHorizontal: 14, height: 48, color: theme.text, borderWidth: 1, borderColor: theme.border, marginRight: 8, fontSize: 14 }} />
              <TextInput value={spec.value} onChangeText={(text) => handleSpecChange(index, "value", text)} placeholder="Nilai (cth: 24MP)" placeholderTextColor="#9CA3AF" style={{ flex: 1, backgroundColor: theme.inputBg, borderRadius: 12, paddingHorizontal: 14, height: 48, color: theme.text, borderWidth: 1, borderColor: theme.border, marginRight: 8, fontSize: 14 }} />
              {specs.length > 1 && (
                <TouchableOpacity onPress={() => handleRemoveSpec(index)} style={{ padding: 8, backgroundColor: "#FEF2F2", borderRadius: 10 }}>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}

          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 20 }} />

          {/* ATURAN SEWA */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="shield-checkmark" size={20} color={theme.brandPrimary} style={{ marginRight: 8 }} />
              <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>Aturan Sewa</Text>
            </View>
            <TouchableOpacity onPress={handleAddTerm} style={{ flexDirection: "row", alignItems: "center", backgroundColor: theme.badgeBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
              <Ionicons name="add" size={16} color={theme.brandDark} />
              <Text style={{ color: theme.brandDark, fontWeight: "700", marginLeft: 4, fontSize: 12 }}>Add</Text>
            </TouchableOpacity>
          </View>

          {rentalTerms.map((term, index) => (
            <View key={index} style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
              <TextInput value={term} onChangeText={(text) => handleTermChange(index, text)} placeholder="Cth: Wajib menjaminkan KTP asli" placeholderTextColor="#9CA3AF" style={{ flex: 1, backgroundColor: theme.inputBg, borderRadius: 12, paddingHorizontal: 14, height: 48, color: theme.text, borderWidth: 1, borderColor: theme.border, marginRight: 8, fontSize: 14 }} />
              {rentalTerms.length > 1 && (
                <TouchableOpacity onPress={() => handleRemoveTerm(index)} style={{ padding: 8, backgroundColor: "#FEF2F2", borderRadius: 10 }}>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* SUBMIT BUTTON */}
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={handlePublish} 
          style={{ backgroundColor: theme.brandPrimary, paddingVertical: 18, borderRadius: 20, justifyContent: "center", alignItems: "center", shadowColor: theme.brandPrimary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 }}
        >
          <Text style={{ color: "white", fontWeight: "800", fontSize: 17 }}>Publish Item Sekarang</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}