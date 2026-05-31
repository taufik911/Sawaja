import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function StartPage() {
  const [isChecking, setIsChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await AsyncStorage.getItem("@currentUser");
        if (session) {
          setHasSession(true);
        } else {
          setHasSession(false);
        }
      } catch (error) {
        setHasSession(false);
      } finally {
        setIsChecking(false);
      }
    };

    checkSession();
  }, []);

  // Tampilkan loading sebentar saat mengecek database lokal
  if (isChecking) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F9FAFB" }}>
        <ActivityIndicator size="large" color="#49C5B6" />
      </View>
    );
  }

  // Lempar ke halaman yang sesuai dengan aman (tanpa bug stuck loading)
  if (hasSession) {
    return <Redirect href="/(tabs)" />;
  } else {
    return <Redirect href="/login" />;
  }
}