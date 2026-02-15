// app/(root)/book-ride.tsx
import { useEffect } from "react";
import { Image, Text, View } from "react-native";

import Payment from "@/components/Payment";
import RideLayout from "@/components/RideLayout";
import { icons } from "@/constants";
import { formatTime } from "@/lib/utils";
import { useDriverStore, useLocationStore } from "@/store";
import { useCurrentUser } from "@/hooks/useUser"; // ← custom hook for your API

const BookRide = () => {
  const { data: currentUser } = useCurrentUser(); // returns { id: number, first_name, last_name, ... }
  const { userAddress, destinationAddress, userLatitude, userLongitude, destinationLatitude, destinationLongitude } = useLocationStore();
  const { drivers, selectedDriver } = useDriverStore();

  const driverDetails = drivers.find(driver => driver.id === selectedDriver);

  // Safety check
  if (!driverDetails || !currentUser) {
    return (
      <RideLayout title="Book Ride">
        <Text className="text-red-500">Driver or user data missing</Text>
      </RideLayout>
    );
  }

  // Determine tariff (you may need UI to select this)
  const tariffCode = "economy"; // ← TODO: get from selection

  return (
      <RideLayout title="Book Ride">
        <Text className="text-xl font-JakartaSemiBold mb-3">
          Ride Information
        </Text>

        <View className="flex flex-col w-full items-center justify-center mt-10">
          <Image
            source={{ uri: driverDetails.profile_image_url }}
            className="w-28 h-28 rounded-full"
          />

          <View className="flex flex-row items-center justify-center mt-5 space-x-2">
            <Text className="text-lg font-JakartaSemiBold">
              {driverDetails.first_name} {driverDetails.last_name}
            </Text>

            <View className="flex flex-row items-center space-x-0.5">
              <Image source={icons.star} className="w-5 h-5" resizeMode="contain" />
              <Text className="text-lg font-JakartaRegular">
                {driverDetails.rating}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex flex-col w-full items-start justify-center py-3 px-5 rounded-3xl bg-general-600 mt-5">
          <View className="flex flex-row items-center justify-between w-full border-b border-white py-3">
            <Text className="text-lg font-JakartaRegular">Ride Price</Text>
            <Text className="text-lg font-JakartaRegular text-[#0CC25F]">
              ${driverDetails.price}
            </Text>
          </View>

          <View className="flex flex-row items-center justify-between w-full border-b border-white py-3">
            <Text className="text-lg font-JakartaRegular">Pickup Time</Text>
            <Text className="text-lg font-JakartaRegular">
              {formatTime(driverDetails.time!)}
            </Text>
          </View>
        </View>

        <View className="flex flex-col w-full items-start justify-center mt-5">
          <View className="flex flex-row items-center justify-start mt-3 border-t border-b border-general-700 w-full py-3">
            <Image source={icons.to} className="w-6 h-6" />
            <Text className="text-lg font-JakartaRegular ml-2">
              {userAddress}
            </Text>
          </View>

          <View className="flex flex-row items-center justify-start border-b border-general-700 w-full py-3">
            <Image source={icons.point} className="w-6 h-6" />
            <Text className="text-lg font-JakartaRegular ml-2">
              {destinationAddress}
            </Text>
          </View>
        </View>

        <Payment
          fullName={`${currentUser.first_name} ${currentUser.last_name}`}
          // Email is optional; fallback to empty or omit if not used
          email="" 
          amount={driverDetails.price ?? "0"} // e.g. "15.50"
          driverId={driverDetails.id} // numeric user.id of driver
          rideTime={driverDetails.time!}
          // Pass additional required data (optional, depending on Payment component design)
        />
      </RideLayout>
  );
};

export default BookRide;