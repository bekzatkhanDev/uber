import { useState, useMemo } from "react";
import {
  View,
  Image,
  TextInput,
  FlatList,
  TouchableOpacity,
  Text,
  Keyboard,
  ActivityIndicator,
} from "react-native";

import { icons } from "@/constants";
import { GoogleInputProps } from "@/types/type";
import { usePlaceSearch, PlaceSearchResult } from "@/hooks/usePlaceSearch";

const GoogleTextInput = ({
  icon,
  initialLocation,
  containerStyle,
  textInputBackgroundColor,
  handlePress,
}: GoogleInputProps) => {
  const [query, setQuery] = useState(initialLocation || "");
  const [showResults, setShowResults] = useState(false);

  // Use TanStack Query for place search
  const { data: results = [], isLoading } = usePlaceSearch(query);

  // Filter results based on query length for display
  const displayResults = useMemo(() => {
    return query.length >= 3 ? results : [];
  }, [results, query]);

  const handleQueryChange = (text: string) => {
    setQuery(text);
    setShowResults(true);
  };

  const handleSelectResult = (result: PlaceSearchResult) => {
    setShowResults(false);
    setQuery(result.name);
    Keyboard.dismiss();

    handlePress({
      latitude: result.point.lat,
      longitude: result.point.lon,
      address: result.address ? `${result.name}, ${result.address}` : result.name,
    });
  };

  const renderResult = ({ item }: { item: PlaceSearchResult }) => (
    <TouchableOpacity
      className="p-3 border-b border-gray-200"
      onPress={() => handleSelectResult(item)}
    >
      <Text className="text-base font-semibold text-gray-800">{item.name}</Text>
      {item.address ? (
        <Text className="text-sm text-gray-500 mt-1">{item.address}</Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <View
      className={`flex flex-row items-center justify-center relative z-50 rounded-xl ${containerStyle}`}
    >
      <View className="flex-1 relative">
        <View
          className="flex flex-row items-center rounded-full px-4"
          style={{
            backgroundColor: textInputBackgroundColor || "white",
          }}
        >
          <View className="justify-center items-center w-6 h-6 mr-3">
            <Image
              source={icon ? icon : icons.search}
              className="w-6 h-6"
              resizeMode="contain"
            />
          </View>
          <TextInput
            className="flex-1 py-3 text-base font-semibold"
            placeholder={initialLocation || "Where do you want to go?"}
            placeholderTextColor="gray"
            value={query}
            onChangeText={handleQueryChange}
            onFocus={() => setShowResults(true)}
          />
          {isLoading && (
            <ActivityIndicator size="small" color="#0286FF" />
          )}
        </View>

        {/* Search Results Dropdown */}
        {showResults && displayResults.length > 0 && (
          <View
            className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-white shadow-lg"
            style={{ zIndex: 99, maxHeight: 300 }}
          >
            <FlatList
              data={displayResults}
              renderItem={renderResult}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}

        {/* No Results Message */}
        {showResults && query.length >= 3 && !isLoading && displayResults.length === 0 && (
          <View
            className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-white shadow-lg p-4"
            style={{ zIndex: 99 }}
          >
            <Text className="text-gray-500 text-center">No results found</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default GoogleTextInput;
