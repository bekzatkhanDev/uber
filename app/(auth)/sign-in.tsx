// app/(auth)/sign-in.tsx
import { Link, router } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, ScrollView, Text, View } from "react-native";

import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import { icons, images } from "@/constants";
import { fetchAPI } from "@/lib/fetch"; // must include JWT handling
import * as SecureStore from "expo-secure-store";

const SignIn = () => {
  const [form, setForm] = useState({
    phone: "", // ← phone, not email
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const onSignInPress = useCallback(async () => {
    if (!form.phone || !form.password) {
      Alert.alert("Error", "Please enter phone and password");
      return;
    }

    setLoading(true);
    try {
      // Call your Django endpoint
      const response = await fetchAPI("/auth/login/", {
        method: "POST",
        body: JSON.stringify({
          phone: form.phone,
          password: form.password,
        }),
      });

      // Save JWT tokens
      await SecureStore.setItemAsync("access-token", response.access);
      await SecureStore.setItemAsync("refresh-token", response.refresh);

      // Redirect to home
      router.replace("/(root)/(tabs)/home");
    } catch (err: any) {
      console.error("Login error:", err);
      let message = "Login failed. Please try again.";
      if (err?.status === 401) {
        message = "Invalid phone or password.";
      } else if (err?.message) {
        message = err.message;
      }
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  }, [form]);

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1">
        <View className="relative w-full h-[250px]">
          <Image source={images.signUpCar} className="z-0 w-full h-[250px]" />
          <Text className="text-2xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
            Welcome 👋
          </Text>
        </View>

        <View className="p-5">
          <InputField
            label="Phone Number"
            placeholder="Enter phone (e.g. +77071234567)"
            icon={icons.call}
            keyboardType="phone-pad"
            value={form.phone}
            onChangeText={(value) => setForm({ ...form, phone: value })}
          />

          <InputField
            label="Password"
            placeholder="Enter password"
            icon={icons.lock}
            secureTextEntry={true}
            value={form.password}
            onChangeText={(value) => setForm({ ...form, password: value })}
          />

          <CustomButton
            title={loading ? "Signing in..." : "Sign In"}
            onPress={onSignInPress}
            className="mt-6"
            disabled={loading}
          />

          {/* Optional: Remove OAuth if not supported */}
          {/* <OAuth /> */}

          <Link
            href="/(auth)/sign-up"
            className="text-lg text-center text-general-200 mt-10"
          >
            Don't have an account?{" "}
            <Text className="text-primary-500">Sign Up</Text>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
};

export default SignIn;