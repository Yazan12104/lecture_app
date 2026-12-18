import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ContentSection, ContentType } from '@/shared/types';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  AccountRejected: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token?: string } | undefined;
};

export type HomeStackParamList = {
  Home: undefined;
};

export type BrowseStackParamList = {
  Years: undefined;
  Semesters: { year: number; yearLabel?: string };
  SubjectsList: {
    year: number;
    half: 1 | 2;
    semesterLabel?: string;
  };
};

export type OrdersStackParamList = {
  Orders: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  BrowseTab: NavigatorScreenParams<BrowseStackParamList>;
  PackagesTab: undefined;
  OrdersTab: NavigatorScreenParams<OrdersStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;

  SubjectDetail: { subjectId: string; title?: string };
  ContentList: {
    subjectId: string;
    section: ContentSection;
    title?: string;
    subjectTitle?: string;
  };
  ContentViewer: {
    contentId: string;
    type: ContentType;
    title?: string;
    subjectName?: string;
  };
  Search: undefined;
  Notifications: undefined;

  PackageDetail: { packageId: string; title?: string };
  UnlockSubject: { tableName: string; itemId: string; title?: string; price?: number };
  PaymentInstructions: { tableName: string; itemId: string; title?: string; price?: number };
  SubmitTransaction: { tableName: string; itemId: string; title?: string; price?: number };
  OrderSubmitted: { paymentId: string };
  OrderDetail: { paymentId: string };

  MySubjects: undefined;
  EditProfile: undefined;
  Terms: undefined;
  Settings: undefined;
  Support: undefined;

  DevRouteMap: undefined;
  DevDesignSystem: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, T>,
    RootStackScreenProps<'Auth'>
  >;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<MainTabParamList, 'HomeTab'>,
      RootStackScreenProps<'Main'>
    >
  >;

export type BrowseStackScreenProps<T extends keyof BrowseStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<BrowseStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<MainTabParamList, 'BrowseTab'>,
      RootStackScreenProps<'Main'>
    >
  >;

export type OrdersStackScreenProps<T extends keyof OrdersStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<OrdersStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<MainTabParamList, 'OrdersTab'>,
      RootStackScreenProps<'Main'>
    >
  >;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<ProfileStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<MainTabParamList, 'ProfileTab'>,
      RootStackScreenProps<'Main'>
    >
  >;

export type PackagesTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'PackagesTab'>,
  RootStackScreenProps<'Main'>
>;
