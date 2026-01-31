import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../context/AuthContext';
import { leagueAPI } from '../services/api';

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      const response = await leagueAPI.getAll();
      setLeagues(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch leagues');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeagues();
  };

  const features = [
    {
      title: 'Leagues',
      description: 'Manage your cricket leagues',
      icon: 'group',
      color: '#1976d2',
      action: () => navigation.navigate('Leagues'),
    },
    {
      title: 'Live Scoring',
      description: 'Score matches in real-time',
      icon: 'cricket-score',
      color: '#388e3c',
      action: () => navigation.navigate('Matches'),
    },
    {
      title: 'Statistics',
      description: 'View player and team stats',
      icon: 'bar-chart',
      color: '#f57c00',
      action: () => navigation.navigate('Statistics'),
    },
    {
      title: 'Teams',
      description: 'Manage team rosters',
      icon: 'people',
      color: '#d32f2f',
      action: () => navigation.navigate('Teams'),
    },
  ];

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome back, {user?.firstName || 'User'}!
        </Text>
        <Text style={styles.subtitleText}>
          Manage your cricket tournaments on the go
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <TouchableOpacity
              key={index}
              style={styles.featureCard}
              onPress={feature.action}
            >
              <View style={[styles.iconContainer, { backgroundColor: feature.color }]}>
                <Icon name={feature.icon} size={32} color="white" />
              </View>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Leagues</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Leagues')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {leagues.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="group" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No leagues yet</Text>
            <Text style={styles.emptySubtext}>
              Create your first league to get started
            </Text>
          </View>
        ) : (
          leagues.slice(0, 3).map((league) => (
            <TouchableOpacity
              key={league.id}
              style={styles.leagueCard}
              onPress={() => navigation.navigate('LeagueDetail', { leagueId: league.id })}
            >
              <View style={styles.leagueInfo}>
                <Text style={styles.leagueName}>{league.name}</Text>
                {league.description && (
                  <Text style={styles.leagueDescription} numberOfLines={1}>
                    {league.description}
                  </Text>
                )}
                <View style={styles.leagueMeta}>
                  <Text style={styles.leagueRole}>{league.role}</Text>
                </View>
              </View>
              <Icon name="chevron-right" size={24} color="#ccc" />
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Getting Started</Text>
        <View style={styles.guideCard}>
          <Text style={styles.guideTitle}>Quick Start Guide</Text>
          <View style={styles.guideStep}>
            <Icon name="looks-one" size={20} color="#1976d2" />
            <Text style={styles.guideText}>Create your first league</Text>
          </View>
          <View style={styles.guideStep}>
            <Icon name="looks-two" size={20} color="#1976d2" />
            <Text style={styles.guideText}>Add teams and players</Text>
          </View>
          <View style={styles.guideStep}>
            <Icon name="looks-3" size={20} color="#1976d2" />
            <Text style={styles.guideText}>Schedule tournaments and matches</Text>
          </View>
          <View style={styles.guideStep}>
            <Icon name="looks-4" size={20} color="#1976d2" />
            <Text style={styles.guideText}>Use live scoring during matches</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitleText: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  section: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    color: '#1976d2',
    fontSize: 14,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  featureDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
    textAlign: 'center',
  },
  leagueCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    marginBottom: 10,
  },
  leagueInfo: {
    flex: 1,
  },
  leagueName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  leagueDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  leagueMeta: {
    flexDirection: 'row',
    marginTop: 5,
  },
  leagueRole: {
    fontSize: 12,
    color: '#1976d2',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  guideCard: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  guideStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  guideText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
});

export default DashboardScreen;