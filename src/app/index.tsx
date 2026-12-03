import Onboarding from '../screens/Onboarding';
import Home from '../screens/Home';
import Profile from '../screens/Profile';
import React, {useState, useEffect} from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Stack = createNativeStackNavigator();


export default function HomeScreen() {
  
 const [state, setState] = useState({
  isLoading: true,
  isOnboardingCompleted: false,
});

useEffect(() => {
  AsyncStorage.multiGet(['name', 'email']).then(values => {
    const completed = (values[0][1] != null && values[0][1].trim().length > 0) && (values[1][1] != null && values[1][1].trim().length > 0);

    setState({
      isLoading: false,
      isOnboardingCompleted: completed,
    });
  });
}, []);

if (state.isLoading) {
  return null; // Of een SplashScreen
}

return (
  <NavigationContainer>
    <Stack.Navigator
  initialRouteName={state.isOnboardingCompleted ? 'Home' : 'Onboarding'}
>
  <Stack.Screen name="Onboarding" component={Onboarding} />
  <Stack.Screen name="Home" component={Home} />
  <Stack.Screen name="Profile" component={Profile} />
</Stack.Navigator>
  </NavigationContainer>
);
}