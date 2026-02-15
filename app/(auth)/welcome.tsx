import { router } from "expo-router";
import { useRef, useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Swiper from "react-native-swiper";

import CustomButton from "@/components/CustomButton";
import { onboarding } from "@/constants";

const Home = () => {
  const swiperRef = useRef<Swiper>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === onboarding.length - 1;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Skip Button */}
      <View className="w-full items-end px-5 pt-4">
        <TouchableOpacity
          onPress={() => router.replace("/(auth)/sign-up")}
          className="py-2 px-3"
        >
          <Text className="text-black text-sm font-JakartaBold uppercase tracking-wider">
            Skip
          </Text>
        </TouchableOpacity>
      </View>

      {/* Swiper Content */}
      <View className="flex-1 justify-center px-6">
        <Swiper
          ref={swiperRef}
          loop={false}
          showsButtons={false}
          showsPagination
          paginationStyle={{ bottom: 40 }}
          dot={
            <View className="w-8 h-1 mx-1 bg-[#E2E8F0] rounded-full" />
          }
          activeDot={
            <View className="w-8 h-1 mx-1 bg-[#0286FF] rounded-full" />
          }
          onIndexChanged={setActiveIndex}
        >
          {onboarding.map((item) => (
            <View key={item.id} className="items-center justify-center py-4">
              {/* Illustration */}
              <View className="w-full max-w-xs aspect-square mb-8">
                <Image
                  source={item.image}
                  className="w-full h-full"
                  resizeMode="contain"
                />
              </View>

              {/* Title */}
              <Text className="text-2xl font-bold text-center text-gray-900 mb-3 px-2">
                {item.title}
              </Text>

              {/* Description */}
              <Text className="text-base text-center text-gray-600 leading-relaxed px-4">
                {item.description}
              </Text>
            </View>
          ))}
        </Swiper>
      </View>

      {/* CTA Button */}
      <View className="w-full px-6 pb-8">
        <CustomButton
          title={isLastSlide ? "Get Started" : "Next"}
          onPress={() =>
            isLastSlide
              ? router.replace("/(auth)/sign-up")
              : swiperRef.current?.scrollBy(1)
          }
          className="w-full"
        />
      </View>
    </SafeAreaView>
  );
};

export default Home;