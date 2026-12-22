export type RootStackParamList = {
  MainTabs: undefined;
  SessionDetails: {
    sessionId: number;
  };
  BookSession: {
    sessionId: number;
  };
};

export type BottomTabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};