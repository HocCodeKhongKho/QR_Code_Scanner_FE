import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Header } from '../ui/kit';
import { useTheme } from '../store/AppStore';

const CONTENT = {
  terms: {
    title: 'Terms of Use',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: 'By downloading, accessing, or using the QR Code Scanner app, you agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the application.',
      },
      {
        heading: '2. Permitted Use',
        body: 'This app is designed to help you scan, create, and manage QR codes and barcodes. You agree to use the service only for lawful purposes and in accordance with these Terms.',
      },
      {
        heading: '3. Intellectual Property',
        body: 'All trademarks, logos, service marks, and interface designs displayed within the application are the property of their respective owners.',
      },
      {
        heading: '4. Limitation of Liability',
        body: 'The app is provided on an "AS IS" and "AS AVAILABLE" basis without any warranties of any kind. We do not guarantee that scans will always be error-free or uninterrupted.',
      },
      {
        heading: '5. Changes to Terms',
        body: 'We reserve the right to modify these terms at any time. Continued use of the app after changes constitutes acceptance of the new terms.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We respect your privacy. The QR Code Scanner app works primarily offline on your device. We only request camera permissions to scan codes, and photo library permissions when you choose to import or save images.',
      },
      {
        heading: '2. Local Data Storage',
        body: 'All your scanned codes and created codes are stored locally on your device via AsyncStorage. We do not upload your personal scan history to any external servers.',
      },
      {
        heading: '3. Camera and Photo Permissions',
        body: 'Camera access is strictly used in real-time to detect codes in view. Photos accessed from your gallery are processed locally on your phone and are never transmitted.',
      },
      {
        heading: '4. Third-Party Services',
        body: 'When you tap to search product barcodes on external search engines (such as Google, Amazon, eBay), you will be directed to their respective websites, which operate under their own privacy policies.',
      },
      {
        heading: '5. Contact Us',
        body: 'If you have any questions or feedback regarding this Privacy Policy, please reach out to our support team.',
      },
    ],
  },
};

export default function PolicyScreen({ route, navigation }) {
  const theme = useTheme();
  const type = route?.params?.type || 'terms';
  const data = CONTENT[type] || CONTENT.terms;

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Header title={data.title} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={[st.docTitle, { color: theme.text }]}>{data.title}</Text>
        <Text style={[st.updated, { color: theme.sub }]}>Last updated: November 2026</Text>

        {data.sections.map((sec, index) => (
          <View key={index} style={st.section}>
            <Text style={[st.heading, { color: theme.text }]}>{sec.heading}</Text>
            <Text style={[st.body, { color: theme.sub }]}>{sec.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  docTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  updated: {
    fontSize: 13,
    marginBottom: 20,
  },
  section: {
    marginBottom: 18,
  },
  heading: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
  },
});
