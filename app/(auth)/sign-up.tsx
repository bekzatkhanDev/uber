// app/(auth)/sign-up.tsx
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, Image, ScrollView, Text, View } from "react-native";
import { ReactNativeModal } from "react-native-modal";

import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import { icons, images } from "@/constants";
import { fetchAPI } from "@/lib/fetch";
import * as SecureStore from "expo-secure-store";

const SignUp = () => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    phone: "", // e.g. "+77071234567"
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const onSignUpPress = async () => {
    if (!form.first_name || !form.last_name || !form.phone || !form.password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      // Step 1: Register user
      await fetchAPI("/auth/register/", {
        method: "POST",
        body: JSON.stringify({
          phone: form.phone,
          password: form.password,
          first_name: form.first_name,
          last_name: form.last_name,
        }),
      });

      // Step 2: Auto-login to get tokens
      const loginResponse = await fetchAPI("/auth/login/", {
        method: "POST",
        body: JSON.stringify({
          phone: form.phone,
          password: form.password,
        }),
      });

      // Step 3: Save tokens
      await SecureStore.setItemAsync("access-token", loginResponse.access);
      await SecureStore.setItemAsync("refresh-token", loginResponse.refresh);

      // Show success modal
      setShowSuccessModal(true);
    } catch (err: any) {
      console.error("Registration error:", err);
      let message = "Registration failed. Please try again.";
      if (err?.status === 400) {
        message = "Phone already registered or invalid data.";
      } else if (err?.message) {
        message = err.message;
      }
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1">
        <View className="relative w-full h-[250px]">
          <Image source={images.signUpCar} className="z-0 w-full h-[250px]" />
          <Text className="text-2xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
            Create Your Account
          </Text>
        </View>

        <View className="p-5">
          <InputField
            label="First Name"
            placeholder="Enter first name"
            icon={icons.person}
            value={form.first_name}
            onChangeText={(value) => setForm({ ...form, first_name: value })}
          />
          <InputField
            label="Last Name"
            placeholder="Enter last name"
            icon={icons.person}
            value={form.last_name}
            onChangeText={(value) => setForm({ ...form, last_name: value })}
          />
          <InputField
            label="Phone Number"
            placeholder="e.g. +77071234567"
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
            title={loading ? "Registering..." : "Sign Up"}
            onPress={onSignUpPress}
            className="mt-6"
            disabled={loading}
          />

          {/* Optional: Remove OAuth if not supported */}
          {/* <OAuth /> */}

          <Link
            href="/(auth)/sign-in"
            className="text-lg text-center text-general-200 mt-10"
          >
            Already have an account?{" "}
            <Text className="text-primary-500">Log In</Text>
          </Link>
        </View>

        <ReactNativeModal isVisible={showSuccessModal}>
          <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px] items-center">
            <Image
              source={images.check}
              className="w-[110px] h-[110px] mx-auto my-5"
            />
            <Text className="text-3xl font-JakartaBold text-center">
              Account Created!
            </Text>
            <Text className="text-base text-gray-400 font-Jakarta text-center mt-2">
              You can now book rides and manage your trips.
            </Text>
            <CustomButton
              title="Go to Home"
              onPress={() => router.push("/(root)/(tabs)/home")}
              className="mt-5"
            />
          </View>
        </ReactNativeModal>
      </View>
    </ScrollView>
  );
};

export default SignUp;