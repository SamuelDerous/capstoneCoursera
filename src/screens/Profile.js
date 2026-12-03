
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import {validateEmail, validatePhone} from '../utils/validations';
import Header from '../header_and_footer/Header';
import { MaskedTextInput} from 'react-native-mask-text';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PersonalInformationScreen({ navigation }) {
  
  const [image, setImage] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderStatus, setOrderStatus] = useState(true);
  const [passwordChanges, setPasswordChanges] = useState(false);
  const [specialOffers, setSpecialOffers] = useState(false);
  const [newsletter, setNewsletter] = useState(false);

  const isPhoneValid = validatePhone(phone);
  const isEmailValid = validateEmail(email);

  const information = async () => {
      try {
        const values = await AsyncStorage.multiGet(['name', 
          'email', 
          'lastName',
          'phone',
          'image',
          'orderStatus',
          'passwordChanges',
          'specialOffers',
          'newsletter']);
        setFirstName(values[0][1]);
        setEmail(values[1][1]);
        setLastName(values[2][1]);
        setPhone(values[3][1] ?? '');
        setImage(values[4][1] ?? '');
        setOrderStatus(values[5][1] === 'true');
        setPasswordChanges(values[6][1] === 'true');
        setSpecialOffers(values[7][1] === 'true');
        setNewsletter(values[8][1] === 'true');
      } catch (e) {
        Alert.alert(`An error occurred: ${e.message}`);
      }
    };
  
    useEffect(() => {
    (async () => {
      information();
    })();
  }, []);
 

  const toggleNotification = (key) => {
    setNotifications(previous => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSave = async () => {
    try {
      await AsyncStorage.multiSet([
            ['name', firstName],
            ['firstName', firstName],
            ['lastName', lastName ?? ''],
            ['email', email],
            ['phone', phone ?? ''],
            ['image', image ?? ''],
            ['orderStatus', String(orderStatus ?? false)],
            ['passwordChanges', String(passwordChanges ?? false)],
            ['specialOffers', String(specialOffers ?? false)],
            ['newsletter', String(newsletter ?? false)]
          ]);
        } catch(e) {
            Alert.alert('Something went terribly wrong!');
        }
        
  };

  const inputCorrect = () => {
    return (isEmailValid && (phone === null || phone.trim().length <= 0 || isPhoneValid) && (firstName.length > 0)); 
  }

  const handleDiscard = () => {
    information();
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();  
      navigation.navigate("Onboarding");
    } catch(e) {
      Alert.alert("Something went wrong. Try it again later");
    }
    
  };

  const CustomCheckbox = ({ label, checked, onPress }) => (
    <TouchableOpacity
      style={styles.checkboxRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, checked && styles.checked]}>
        {checked && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <Text style={styles.checkboxLabel}>{label}</Text>
    </TouchableOpacity>
  );

const pickImage = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    alert('Toegang tot je fotogalerij is nodig.');
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });

  if (!result.canceled) {
    setImage(result.assets[0].uri);
  }
};

  return (
    <View style={styles.container}>

      <Header 
        navigation={navigation}
        image={image}
        firstName={firstName}
        lastName={lastName}/> 

      <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              {/* Personal information */}
              <Text style={styles.sectionTitle}>
                Personal information
              </Text>
              <Text style={styles.inputLabel}>Avatar</Text>
              <View style={styles.avatarRow}>
              <TouchableOpacity
                onPress={pickImage}
                activeOpacity={0.7}
                style={styles.largeAvatar}
              >
                {image ? (
                  <Image
                    source={{ uri: image }}
                    style={styles.largeAvatar}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarInitials}>
                    {firstName?.charAt(0).toUpperCase()}
                    {lastName?.charAt(0).toUpperCase()}
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setImage('')}
                activeOpacity={0.7}
                style={styles.deleteAvatar}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="#000"
                />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>First Name</Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                autoCapitalize="words"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Last name</Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="none"
              />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType='email-address'
              autoCapitalize="none"
            />
          </View>
          <View style={styles.inputGroup}>      
            <Text style={styles.inputLabel}>Phone</Text>      
            <MaskedTextInput
              mask="(999) 999-9999"
              value={phone}
              onChangeText={(text, rawText) => {
                setPhone(text);
              }}
              keyboardType="phone-pad"
              placeholder="(123) 456-7890"
              style={styles.input}
            />
          </View>

          {/* Email notifications */}
          <Text style={styles.sectionTitle}>Email notifications</Text>
          <View style={styles.notifications}>
            <CustomCheckbox
              label="Order statuses"
              checked={orderStatus}
              onPress={() => setOrderStatus((previous) => !previous)}
            />
            <CustomCheckbox
              label="Password changes"
              checked={passwordChanges}
              onPress={() => setPasswordChanges((previous) => !previous)}
            />
            <CustomCheckbox
              label="Special offers"
              checked={specialOffers}
              onPress={() => setSpecialOffers((previous) => !previous)}
            />
            <CustomCheckbox
              label="Newsletter"
              checked={newsletter}
              onPress={() => setNewsletter((previous) => !previous)}
            />
          </View>

          {/* Buttons */}
          <Pressable
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>Log out</Text>
          </Pressable>
          <View style={styles.bottomButtons}>
            <Pressable
              style={styles.discardButton}
              onPress={handleDiscard}
            >
              <Text style={styles.ButtonText}>Discard changes</Text>
            </Pressable>
            <Pressable
              style={[
                styles.saveButton,
                !inputCorrect() && styles.saveButtonDisabled
              ]}
              onPress={handleSave}
              disabled={!inputCorrect()}  
            >
              <Text style={styles.buttonText}>Save changes</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8E9DF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: 12,
    paddingTop: 17,
    paddingBottom: 35,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#344054',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#74788B',
    marginBottom: 6,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 19,
    gap: 12,
  },
  largeAvatar: {
    width: 60,
    height: 60,
    borderRadius: 35,
    backgroundColor: '#E6D8CA',
    justifyContent: 'center',
    alignItems: 'center',
    resizeMode: 'contain',
  },
  inputGroup: {
    marginBottom: 22,
  },
  input: {
    height: 34,
    borderWidth: 1,
    borderColor: '#D5D7E0',
    borderRadius: 6,
    paddingHorizontal: 9,
    fontSize: 12,
    color: '#45465A',
  },
  notifications: {
    marginTop: -4,
    marginBottom: 25,
    gap: 13,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 14,
    height: 14,
    borderWidth: 1,
    borderColor: '#87938E',
    borderRadius: 3,
    marginRight: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checked: {
    backgroundColor: '#495E57',
    borderColor: '#495E57',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 11,
    color: '#55566B',
  },
  logoutButton: {
    height: 33,
    backgroundColor: '#F4CE14',
    borderWidth: 1,
    borderColor: '#D6A900',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  ButtonText: {
  color: '#333333',
  fontWeight: 'bold',
  fontSize: 16,
},
  bottomButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  discardButton: {
    borderWidth: 1,
    backgroundColor: '#495E57',
    borderRadius: 6,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  discardText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 11,
  },
  saveButton: {
    backgroundColor: '#495E57',
    borderRadius: 6,
    paddingVertical: 11,
    paddingHorizontal: 16,
    elevation: 3,
  },
  saveButtonDisabled: {
    backgroundColor: '#cccccc',
    borderRadius: 6,
    paddingVertical: 11,
    paddingHorizontal: 16,
    elevation: 3,
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 11,
  },
  deleteAvatar: {
    position: 'absolute',
    top: -10,
    left: 45,
    zIndex: 1,
    padding: 5,
  },
});
