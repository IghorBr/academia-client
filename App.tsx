import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import ClientScreen from './screens/ClientScreen';
import GameScreen from './screens/GameScreen';

// npx expo prebuild
// npx expo run:android

export type RootStackParamList = {
  Home: undefined;
  Client: undefined;
  Game: any;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Academia Cliente' }} />
        <Stack.Screen name="Client" component={ClientScreen} options={{ title: 'Conectar ao Jogo' }} />
        <Stack.Screen name="Game" component={GameScreen} options={{ title: 'Jogo' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}