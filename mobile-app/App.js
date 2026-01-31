import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { AuthProvider } from './src/context/AuthContext';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import LeaguesScreen from './src/screens/LeaguesScreen';
import LeagueDetailScreen from './src/screens/LeagueDetailScreen';
import TournamentsScreen from './src/screens/TournamentsScreen';
import TournamentDetailScreen from './src/screens/TournamentDetailScreen';
import TeamsScreen from './src/screens/TeamsScreen';
import TeamDetailScreen from './src/screens/TeamDetailScreen';
import MatchesScreen from './src/screens/MatchesScreen';
import MatchDetailScreen from './src/screens/MatchDetailScreen';
import LiveScoringScreen from './src/screens/LiveScoringScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Dashboard':
              iconName = 'dashboard';
              break;
            case 'Leagues':
              iconName = 'group';
              break;
            case 'Matches':
              iconName = 'cricket-score';
              break;
            case 'Statistics':
              iconName = 'bar-chart';
              break;
            default:
              iconName = 'help';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1976d2',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Leagues" component={LeaguesScreen} />
      <Tab.Screen name="Matches" component={MatchesScreen} />
      <Tab.Screen name="Statistics" component={StatisticsScreen} />
    </Tab.Navigator>
  );
};

const App = () => {
  return (
    <PaperProvider>
      <AuthProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Login">
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen} 
              options={{ title: 'Create Account' }} 
            />
            <Stack.Screen 
              name="Main" 
              component={MainTabs} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="LeagueDetail" 
              component={LeagueDetailScreen} 
              options={{ title: 'League Details' }} 
            />
            <Stack.Screen 
              name="Tournaments" 
              component={TournamentsScreen} 
              options={{ title: 'Tournaments' }} 
            />
            <Stack.Screen 
              name="TournamentDetail" 
              component={TournamentDetailScreen} 
              options={{ title: 'Tournament Details' }} 
            />
            <Stack.Screen 
              name="Teams" 
              component={TeamsScreen} 
              options={{ title: 'Teams' }} 
            />
            <Stack.Screen 
              name="TeamDetail" 
              component={TeamDetailScreen} 
              options={{ title: 'Team Details' }} 
            />
            <Stack.Screen 
              name="MatchDetail" 
              component={MatchDetailScreen} 
              options={{ title: 'Match Details' }} 
            />
            <Stack.Screen 
              name="LiveScoring" 
              component={LiveScoringScreen} 
              options={{ title: 'Live Scoring' }} 
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </PaperProvider>
  );
};

export default App;