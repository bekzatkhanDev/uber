// app/(root)/(tabs)/profile.tsx
import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import InputField from "@/components/InputField";
import { useCurrentUser } from "@/hooks/useUser"; // ← custom hook for /users/me/

const Profile = () => {
  const {  user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text>Failed to load profile</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      <ScrollView
        className="px-5"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <Text className="text-2xl font-JakartaBold my-5">My Profile</Text>

        <View className="flex items-center justify-center my-5">
          {user.profile_image_url ? (
            <Image
              source={{ uri: user.profile_image_url }}
              className="w-[110px] h-[110px] rounded-full border-[3px] border-white shadow-sm shadow-neutral-300"
            />
          ) : (
            <View className="w-[110px] h-[110px] rounded-full bg-gray-200 items-center justify-center">
              <Text className="text-3xl font-bold text-gray-500">
                {user.first_name?.[0]?.toUpperCase() || "?"}
              </Text>
            </View>
          )}
        </View>

        <View className="flex flex-col items-start justify-center bg-white rounded-lg shadow-sm shadow-neutral-300 px-5 py-3">
          <InputField
            label="First Name"
            placeholder={user.first_name || "Not set"}
            containerStyle="w-full"
            inputStyle="p-3.5"
            editable={false}
          />

          <InputField
            label="Last Name"
            placeholder={user.last_name || "Not set"}
            containerStyle="w-full"
            inputStyle="p-3.5"
            editable={false}
          />

          <InputField
            label="Phone"
            placeholder={user.phone || "Not set"}
            containerStyle="w-full"
            inputStyle="p-3.5"
            editable={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;