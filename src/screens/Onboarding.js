import {View, Text, Image, Pressable, TextInput, StyleSheet, Alert} from 'react-native';
import React, {useState, useEffect} from 'react';
import {validateEmail} from '../utils/validations';
import Header from '../header_and_footer/Header'
import AsyncStorage from '@react-native-async-storage/async-storage';

const Onboarding = ({navigation}) => {
  
  const [information, setInformation] = React.useState({
    name: '',
    email: '',
  });
  const isEmailValid = validateEmail(information.email);
  
  useEffect(() => {
    (async () => {
      try {
        const values = await AsyncStorage.multiGet(Object.keys(information));
        const initialState = values.reduce((acc, curr) => {
          acc[curr[0]] = curr[1];
          return acc;
        }, {});
        setInformation({
          name: initialState.name || '',
          email: initialState.email || '',
        });
        
      } catch (e) {
        Alert.alert(`An error occurred: ${e.message}`);
      }
    })();
  }, []);

  const updateState = (key) => () =>
    setInformation((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));

  return (
    <View style={styles.container}>
      <Header 
        navigation={navigation}
        image=''
        firstName={information.name}
        lastName=''/> 

      <View style={styles.content}>
        <Text style={styles.title}>Let us get to know you</Text>
        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={information.name}
          onChangeText={(text) => setInformation(prev => ({ ...prev, name: text }))} />
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          value={information.email}
          placeholder="Enter your email"
          onChangeText={(text) => setInformation(prev => ({ ...prev, email: text }))} />
      </View>
      
      <View style={styles.footer}>  
        <Pressable style={[
          styles.nextButton,
          (!isEmailValid || information.name.trim().length < 1) && styles.nextButtonDisabled
          ]}      
          onPress={async () => {
            try {
              await AsyncStorage.multiSet([
                ['name', information.name],
                ['email', information.email],
              ]);
            } catch(e) {
              Alert.alert(`An error occurred: ${e.message}`);
            }
            navigation.navigate('Home');
            } 
          }
          disabled={!isEmailValid || information.name.trim().length < 1} >
        <Text style={styles.nextButtonText}>Next</Text>
      </Pressable>
    </View>
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#cad1d8',
  },
  header:  {
    width: '100%',
    height: 50,
    alignItems: 'center',
    backgroundColor: '#dde2e8',
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 20,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 120,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  nextButton: {
    alignSelf: 'stretch',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    marginHorizontal: 5,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#F4CE14',
    borderRadius: 8,
  },
  nextButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  nextButtonText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign:'center'
  },
  input: {
    width: '40%',
    height: 40,
    borderColor: '#000',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  footer: {
    alignSelf: 'stretch',
    width: '100%',
    //paddingHorizontal: 20,
    paddingBottom: 10,
    paddingTop: 10,
    backgroundColor: '#dde2e8',
  },
});

export default Onboarding;  