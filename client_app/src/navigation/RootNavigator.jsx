import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAppContext } from "../context/AppContext";

// Auth & Onboarding (01 - 08)
import { LoginScreen } from "../screens/auth/LoginScreen";
import { SignUpScreen } from "../screens/auth/SignUpScreen";
import { VerifiedScreen } from "../screens/auth/VerifiedScreen";
import { VerifyCodeScreen } from "../screens/auth/VerifyCodeScreen";
import { WelcomeScreen } from "../screens/auth/WelcomeScreen";
import { ChooseRoleScreen } from "../screens/onboarding/ChooseRoleScreen";
import { DiveInScreen } from "../screens/onboarding/DiveInScreen";
import { HomeDashboardScreen } from "../screens/onboarding/HomeDashboardScreen";

// Diet Tracker (09 - 13)
import { DietMenuScreen } from "../screens/diet/DietMenuScreen";
import { DietRecallScreen } from "../screens/diet/DietRecallScreen";
import { EditPastDayScreen } from "../screens/diet/EditPastDayScreen";
import { FoodLogScreen } from "../screens/diet/FoodLogScreen";
import { MealPlansScreen } from "../screens/diet/MealPlansScreen";
import { RecipesScreen } from "../screens/diet/RecipesScreen";

// Workout Buddy & Progress (14 - 19)
import { WorkoutChecklistScreen } from "../screens/workout/WorkoutChecklistScreen";
import { WorkoutGuidelinesScreen } from "../screens/workout/WorkoutGuidelinesScreen";
import { WorkoutLibraryScreen } from "../screens/workout/WorkoutLibraryScreen";
import { WorkoutMenuScreen } from "../screens/workout/WorkoutMenuScreen";
import { WorkoutProgressScreen } from "../screens/workout/WorkoutProgressScreen";

// Profile & MELD (20) + Bottom dock screens
import { FindBuddyScreen } from "../screens/common/FindBuddyScreen";
import { JournalScreen } from "../screens/common/JournalScreen";
import { UploadWorkoutScreen } from "../screens/common/UploadWorkoutScreen";
import { EditProfileScreen } from "../screens/profile/EditProfileScreen";

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const { isAuthenticated, user } = useAppContext();
  const hasCompletedOnboarding = Boolean(isAuthenticated && user?.role);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      {!hasCompletedOnboarding ? (
        isAuthenticated ? (
          <Stack.Screen name="ChooseRole" component={ChooseRoleScreen} />
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="VerifyCode" component={VerifyCodeScreen} />
            <Stack.Screen name="Verified" component={VerifiedScreen} />
          </>
        )
      ) : (
        <>
          <Stack.Screen name="HomeDashboard" component={HomeDashboardScreen} />
          <Stack.Screen name="DiveIn" component={DiveInScreen} />

          {/* Diet Tracker */}
          <Stack.Screen name="DietMenu" component={DietMenuScreen} />
          <Stack.Screen name="FoodLog" component={FoodLogScreen} />
          <Stack.Screen name="DietRecall" component={DietRecallScreen} />
          <Stack.Screen name="EditPastDay" component={EditPastDayScreen} />
          <Stack.Screen name="MealPlans" component={MealPlansScreen} />
          <Stack.Screen name="Recipes" component={RecipesScreen} />

          {/* Workout Buddy & Progress */}
          <Stack.Screen name="WorkoutMenu" component={WorkoutMenuScreen} />
          <Stack.Screen
            name="WorkoutLibrary"
            component={WorkoutLibraryScreen}
          />
          <Stack.Screen
            name="WorkoutProgress"
            component={WorkoutProgressScreen}
          />
          <Stack.Screen
            name="WorkoutChecklist"
            component={WorkoutChecklistScreen}
          />
          <Stack.Screen
            name="WorkoutGuidelines"
            component={WorkoutGuidelinesScreen}
          />

          {/* Profile, MELD (Recipient-only) & Bottom Dock */}
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen name="Journal" component={JournalScreen} />
          <Stack.Screen name="UploadWorkout" component={UploadWorkoutScreen} />
          <Stack.Screen name="FindBuddy" component={FindBuddyScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
