import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import styles from '../styles/PassKeyAuthScreensStyles';
import {loginWithPasskey, registerDevicePasskey} from '../helpers/passkeyAuthHelpers';

export default function PasskeyAuthScreens() {
  const [isSignUp, setIsSignUp] = useState(false); // Toggle between Sign In and Sign Up views
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Phase 4 - Step 1: Triggers Passkey Enrollment 
  const handleSignUp = async () => {
    if (!email) return alert('Please enter your email');
    setIsLoading(true);
    try {
      // 1. Fetch challenge parameters from Laravel API (Step 2 & 3 from document)
      // 2. Pass options to native OS Authenticator (Step 4 & 5)
      // 3. Send Attestation Object back to backend (Step 9 & 10)
      console.log('Initiating Passkey Enrollment for:', email);
      
      // Simulating network delay for backend exchange
      setTimeout(() => { setIsLoading(false); alert('Passkey Created Successfully!'); }, 1500);
    } catch (error) {
      setIsLoading(false);
      console.error(error);
    }
  };

  // Phase 4 - Step 2: Triggers Passkey Verification
  const handleSignIn = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch login options from Laravel API (Step 2, 3 & 4 from document)
      // 2. Device locates private key and requests local biometrics (Step 5, 6 & 7)
      // 3. Verify Assertion Object on the backend (Step 10 & 11)
      console.log('Initiating Passkey Assertion for:', email);
      
      setTimeout(() => { setIsLoading(false); alert('Signed In Successfully!'); }, 1500);
    } catch (error) {
      setIsLoading(false);
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.innerContainer}
      >
        {/* Header Icon & Title */}
        <View style={styles.headerContainer}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons 
              name={isSignUp ? "fingerprint" : "shield-key-outline"} 
              size={50} 
              color="#2563EB" 
            />
          </View>
          <Text style={styles.title}>{isSignUp ? 'Create Passkey' : 'Welcome Back'}</Text>
          <Text style={styles.subtitle}>
            {isSignUp 
              ? 'Secure your account using passwordless biometrics' 
              : 'Sign in swiftly using your device saved passkey'}
          </Text>
        </View>

        {/* Form Controls */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="email-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Action Button */}
          <TouchableOpacity 
            style={[styles.primaryButton, isLoading && styles.buttonDisabled]} 
            onPress={isSignUp ? handleSignUp : handleSignIn}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.buttonContent}>
                <MaterialCommunityIcons 
                  name={isSignUp ? "plus-circle-outline" : "face-recognition"} 
                  size={20} 
                  color="#FFFFFF" 
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.buttonText}>
                  {isSignUp ? 'Register Passkey' : 'Sign In with Passkey'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Navigation Switch */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            {isSignUp ? 'Already have a passkey?' : "Don't have an account yet?"}
          </Text>
          <TouchableOpacity onPress={() => { setIsSignUp(!isSignUp); setEmail(''); }}>
            <Text style={styles.toggleText}>
              {isSignUp ? 'Sign in to existing account' : 'Create a passwordless account'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

