import React, { useState } from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, StyleSheet, Alert, Share, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../ui/tokens';
import { Overlay, ColorSheet } from '../ui/kit';
import { useApp, useTheme } from '../store/AppStore';

const SUPPORT_EMAIL = 'support.qrcodescanner@gmail.com';

export default function SettingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { settings, updateSettings, clearHistory, clearCreated } = useApp();
  const [color, setColor] = useState(false);
  const [look, setLook] = useState(false);
  const confirm = (title, msg, fn) => Alert.alert(title, msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: fn }]); // Có hộp xác nhận ở Settings

  const handleContactUs = async () => {
    const subject = encodeURIComponent('QR Code Scanner - Support & Feedback');
    const body = encodeURIComponent(
      `Hi Support Team,\n\nI need help with:\n\n---\nPlatform: ${Platform.OS} (Version: ${Platform.Version})\nApp: QR Code Scanner`
    );
    const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    try {
      const can = await Linking.canOpenURL(mailtoUrl);
      if (can) {
        await Linking.openURL(mailtoUrl);
      } else {
        // Dự phòng khi thiết bị/máy ảo chưa cấu hình app Mail mặc định
        Alert.alert(
          'Contact Us',
          `No default mail client found.\nPlease send your feedback directly to:\n${SUPPORT_EMAIL}`,
          [{ text: 'OK' }]
        );
      }
    } catch (e) {
      Alert.alert('Contact Us', `Support Email: ${SUPPORT_EMAIL}`);
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24 }}>
        <Text style={[st.title, { color: theme.text }]}>Settings</Text>
        <Group title="Scan Settings">
          <Row icon="phone-portrait-outline" label="Vibration" sw={settings.vibration} onSw={(v) => updateSettings({ vibration: v })} />
          <Row icon="volume-high-outline" label="Sound" sw={settings.sound} onSw={(v) => updateSettings({ sound: v })} />
          <Row icon="time-outline" label="Save to History" sw={settings.saveHistory} onSw={(v) => updateSettings({ saveHistory: v })} />
        </Group>
        <Group title="Preferences">
          <Row icon="contrast-outline" label="Appearance" chev onPress={() => setLook(true)} />
          <Row icon="color-palette-outline" label="Default Code Color" chev onPress={() => setColor(true)} />
        </Group>
        <Group title="Infor">
          <Row icon="share-social-outline" label="Share App" onPress={() => Share.share({ message: 'QR Code Scanner' })} />
          <Row icon="document-text-outline" label="Terms of Use" chev onPress={() => navigation.navigate('Policy', { type: 'terms' })} />
          <Row icon="shield-checkmark-outline" label="Privacy Policy" chev onPress={() => navigation.navigate('Policy', { type: 'privacy' })} />
        </Group>
        <Group title="Support">
          <Row icon="mail-outline" label="Contact Us" chev onPress={handleContactUs} />
        </Group>
        <Group title="Settings">
          <Row icon="trash-outline" label="Delete Scanned Codes" onPress={() => confirm('Delete All Scanned Codes', 'Are you sure you want to permanently delete all scanned codes?', clearHistory)} />
          <Row icon="trash-outline" label="Delete Created Codes" onPress={() => confirm('Delete All Created Codes', 'Are you sure you want to permanently delete all created codes?', clearCreated)} />
        </Group>
      </ScrollView>
      <ColorSheet visible={color} fg={settings.fg} bg={settings.bg} onCancel={() => setColor(false)} onSave={(fg, bg) => { updateSettings({ fg, bg }); setColor(false); }} />
      <Overlay visible={look} align="bottom" onBackdrop={() => setLook(false)}>
        <View style={[st.sheet, { backgroundColor: theme.card, paddingBottom: insets.bottom + 16 }]}>
          <Text style={{ textAlign: 'center', fontWeight: '700', fontSize: 16, marginBottom: 12, color: theme.text }}>Appearance</Text>
          {['light', 'dark', 'system'].map((m) => (
            <TouchableOpacity key={m} style={st.mrow} onPress={() => { updateSettings({ appearance: m }); setLook(false); }}>
              <Ionicons name={settings.appearance === m ? 'radio-button-on' : 'radio-button-off'} size={20} color={theme.primary} />
              <Text style={{ marginLeft: 12, fontSize: 15, textTransform: 'capitalize', color: theme.text }}>{m}</Text>
            </TouchableOpacity>))}
        </View>
      </Overlay>
    </View>
  );
}
const Group = ({ title, children }) => {
  const theme = useTheme();
  return (
    <View style={{ marginTop: 18 }}>
      <Text style={[st.g, { color: theme.text }]}>{title}</Text>
      <View style={{ gap: 8 }}>{children}</View>
    </View>
  );
};
const Row = ({ icon, label, sw, onSw, chev, onPress }) => {
  const theme = useTheme();
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} disabled={!onPress} style={[st.row, { backgroundColor: theme.field }]}>
      <Ionicons name={icon} size={18} color={theme.text} />
      <Text style={[st.rl, { color: theme.text }]}>{label}</Text>
      {onSw ? (
        <View style={st.switchContainer}>
          <Switch
            value={sw}
            onValueChange={onSw}
            trackColor={{ true: theme.primary, false: theme.isDark ? '#475569' : '#D1D5DB' }}
            thumbColor="#fff"
            style={Platform.OS === 'ios' ? { transform: [{ scale: 0.82 }] } : undefined}
          />
        </View>
      ) : chev ? (
        <Ionicons name="chevron-forward" size={16} color={theme.sub} />
      ) : null}
    </TouchableOpacity>
  );
};
const st = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', textAlign: 'center', color: C.text },
  g: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 8 },
  row: { height: 48, borderRadius: 10, backgroundColor: C.field, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  rl: { flex: 1, marginLeft: 12, fontSize: 14, color: C.text, fontWeight: '500' },
  switchContainer: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18 },
  mrow: { flexDirection: 'row', alignItems: 'center', height: 46 },
});
