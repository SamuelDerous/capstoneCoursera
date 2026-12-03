import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

const Header = ({ navigation, image, firstName, lastName, avatarPressable=false }) => {
  const logo = require('../../assets/images/Logo.png');

  const avatarContent = image ? (
    <Image
            source={{ uri: image }}
            style={styles.largeAvatar}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.avatarInitialsSmall}>
            {firstName?.charAt(0).toUpperCase() ?? ''}
            {lastName?.charAt(0).toUpperCase() ?? ''}
          </Text>
        );
      
  const canGoBack = Boolean(navigation?.canGoBack?.());
  
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => {
          if(canGoBack) {
            navigation.goBack()
          }
        }
      }
      >
        <Ionicons
          name="arrow-back-circle"
          size={30}
          color="#495e57"
        />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Image
          style={styles.lemon}
          source={logo}
          resizeMode="contain"
        />
      </View>
      {avatarPressable ? (
          <TouchableOpacity
          style={styles.headerAvatar}
          onPress={() => navigation.navigate('Profile')}
          activeOpacity={0.7}
        >
          {avatarContent}
        </TouchableOpacity>
      ) : (
        <View style={styles.headerAvatar}>
          {avatarContent}
        </View>
        )}
      </View>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: '#dde2e8',
  },
  backButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lemon: {
    width: 140,
    height: 40,
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: '#E6D8CA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  largeAvatar: {
    width: 36,
    height: 36,
  },
  avatarInitialsSmall: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#34516c',
  },
});

export default Header;