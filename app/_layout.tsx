import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, View } from "react-native";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState, AppDispatch } from "./store/store";
import { initializeAuth } from "./store/slices/authSlice";
import "../global.css";

function RootNavigation() {
  const [splash, setSplash] = useState(true);
  const dispatch = useDispatch<AppDispatch>();
  const { isInitialized, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Initialize auth state
    dispatch(initializeAuth());
  }, [dispatch]);

  useEffect(() => {
    // Splash screen timer
    const timer = setTimeout(() => {
      setSplash(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Auto redirect when auth is initialized and splash is done
    if (isInitialized && !splash) {
      if (isAuthenticated) {
        router.replace('/Home/home');
      }
    }
  }, [isInitialized, isAuthenticated, splash]);

  if (splash || !isInitialized) {
    return (
      <View className="flex-1 justify-center items-center bg-[#FF5101]">
        <Image source={require('@/assets/images/Splash.png')} />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigation />
    </Provider>
  );
}