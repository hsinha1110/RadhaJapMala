import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleProp, TextStyle, ViewStyle } from "react-native";

export type MainStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Home:undefined
};
export type Props = NativeStackScreenProps<
  MainStackParamList,
  'Onboarding'
>;

export type SplashNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'Splash'
>;


export interface SplashProps {
  onFinish?: () => void;
}

 
export interface PrimaryButtonProps {
  title: string;
  loadingTitle?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  buttonStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
export type Slide = {
  id: string;
  emoji: string;
  title: string;
  description: string;
};

export type FontConfig = {
  regular: string;
  bold: string;
};