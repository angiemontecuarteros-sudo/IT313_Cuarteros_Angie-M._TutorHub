import { colors } from '@/theme/colors';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import type {
  RootStackParamList,
  BottomTabParamList,
} from '@/navigation/types';

import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';

import AuthStack from '@/navigation/AuthStack';

import SplashScreen from '@/screens/SplashScreen';
import SessionsScreen from '@/screens/SessionsScreen';
import SessionDetailsScreen from '@/screens/SessionDetailsScreen';
import MyBookingsScreen from '@/screens/MyBookingsScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import BookSessionScreen from '@/screens/BookSessionScreen';

const Stack =
  createNativeStackNavigator<RootStackParamList>();

const Tab =
  createBottomTabNavigator<BottomTabParamList>();

function MainTabs() {
  const { bookings } = useBookings();

  const bookingCount = bookings.length;

  return (
    <Tab.Navigator
      initialRouteName="Sessions"
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primaryDark,
        },
        headerTintColor: colors.white,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
       tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{
          title: 'Sessions',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={
                focused
                  ? 'book'
                  : 'book-outline'
              }
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',

          tabBarBadge:
            bookingCount > 0
              ? bookingCount
              : undefined,

          tabBarBadgeStyle: {
            backgroundColor: colors.error,
            color: colors.white,
            fontSize: 11,
            fontWeight: 'bold',
          },

          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={
                focused
                  ? 'calendar'
                  : 'calendar-outline'
              }
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={
                focused
                  ? 'person'
                  : 'person-outline'
              }
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  if (!session) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthStack />
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />

      <Stack.Navigator
        key={session.user.id}
        initialRouteName="MainTabs"
        screenOptions={{
          headerStyle: {
           backgroundColor: colors.primaryDark,
          },
          headerTintColor: colors.white,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="SessionDetails"
          component={SessionDetailsScreen}
          options={{
            title: 'Session Details',
          }}
        />

        <Stack.Screen
          name="BookSession"
          component={BookSessionScreen}
          options={{
            title: 'Book Session',
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </>
  );
}