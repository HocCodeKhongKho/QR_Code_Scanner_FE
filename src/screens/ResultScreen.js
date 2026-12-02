import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, Platform, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Header, PrimaryButton, Label, Field, ItemMenu } from '../ui/kit';
import CodeView from '../ui/CodeView';
import { C } from '../ui/tokens';
import { TYPES, typeLabel, BARCODE_FORMATS } from '../lib/types';
import { parseDateTime } from '../lib/codec';
import { imageFile, saveToGallery, shareFile } from '../lib/files';
import { useItemActions } from '../lib/actions';
import { useTheme } from '../store/AppStore';

const ENGINES = [
  { name: 'Google', icon: require('../../assets/engines/google.png'), url: 'https://www.google.com/search?q=' },
  { name: 'amazon', icon: require('../../assets/engines/amazon.png'), url: 'https://www.amazon.com/s?k=' },
  { name: 'ebay', icon: require('../../assets/engines/ebay.png'), url: 'https://www.ebay.com/sch/i.html?_nkw=' },
  { name: 'yahoo!', icon: require('../../assets/engines/yahoo.png'), url: 'https://search.yahoo.com/search?p=' },
  { name: 'Bing', icon: require('../../assets/engines/bing.png'), url: 'https://www.bing.com/search?q=' },
  { name: 'Walmart', icon: require('../../assets/engines/walmart.png'), url: 'https://www.walmart.com/search?q=' },
  { name: 'BEST BUY', icon: require('../../assets/engines/bestbuy.png'), url: 'https://www.bestbuy.com/site/searchpage.jsp?st=' },
];
const open = (url) => Linking.openURL(url).catch(() => Alert.alert('Cannot open', 'No app can open this link.'));
const copy = async (t) => { await Clipboard.setStringAsync(t || ''); Alert.alert('Copied'); };

// Nút chính theo loại mã.
function primaryAction(item) {
  const f = item.fields; const clean = (s) => (s || '').replace(/[\s().-]/g, '');
  switch (item.type) {
    case 'phone': return ['Call', () => open(`tel:${clean(f.phone)}`)];
    case 'website': case 'appstore': return [item.type === 'website' ? 'Open in browser' : 'Open', () => open(f.url)];
    case 'email': return ['Send Email', () => { const q = []; if (f.subject) q.push('subject=' + encodeURIComponent(f.subject)); if (f.body) q.push('body=' + encodeURIComponent(f.body)); open(`mailto:${f.email}${q.length ? '?' + q.join('&') : ''}`); }];
    case 'sms': return ['Send', () => open(`sms:${clean(f.phone)}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(f.message || '')}`)];
    case 'contact': return ['Add to Contacts', async () => {
      try {
        const Contacts = require('expo-contacts');
        const p = await Contacts.requestPermissionsAsync(); if (p.status !== 'granted') return Alert.alert('Contacts', 'Permission is required.');
        await Contacts.addContactAsync({ contactType: 'person', name: [f.firstName, f.lastName].filter(Boolean).join(' '), firstName: f.firstName, lastName: f.lastName, company: f.organization, jobTitle: f.title, nickname: f.nickname, note: f.notes,
          phoneNumbers: f.phone ? [{ label: 'mobile', number: f.phone }] : [], emails: f.email ? [{ label: 'work', email: f.email }] : [] });
        Alert.alert('Added', 'Contact added.');
      } catch (e) { Alert.alert('Contacts', 'Could not add the contact.'); }
    }];
    case 'wifi': return ['Connect to Wifi', async () => {
      if (f.password) {
        await Clipboard.setStringAsync(f.password);
        Alert.alert(
          'Connect to Wifi',
          `Network: "${f.ssid}"\nPassword: "${f.password}" (Copied to clipboard).\n\nPlease connect to this network in your device Settings.`,
          [
            { text: 'Open Settings', onPress: () => Linking.openSettings().catch(() => {}) },
            { text: 'OK', style: 'cancel' }
          ]
        );
      } else {
        Alert.alert('Connect to Wifi', `Network: "${f.ssid}" (Open / No Password).\nPlease connect to this network in your device Settings.`, [
          { text: 'Open Settings', onPress: () => Linking.openSettings().catch(() => {}) },
          { text: 'OK', style: 'cancel' }
        ]);
      }
    }];
    case 'text': return ['Copy', () => copy(f.text)];
    case 'location': return ['Open in Maps', () => open(`https://www.google.com/maps/search/?api=1&query=${f.lat},${f.lon}`)];
    case 'calendar': return ['Open on Calendar', async () => {
      const startDate = parseDateTime(f.start) || new Date();
      const rawEnd = parseDateTime(f.end) || startDate;
      const isDateOnly = !/\d{2}:\d{2}/.test(f.start || '') && !/\d{2}:\d{2}/.test(f.end || '');
      const endDate = isDateOnly
        ? new Date(rawEnd.getFullYear(), rawEnd.getMonth(), rawEnd.getDate() + 1, 0, 0)
        : rawEnd;
      const notes = [f.description, Platform.OS === 'android' && f.url ? f.url : ''].filter(Boolean).join('\n');

      try {
        const Calendar = require('expo-calendar/legacy');
        if (Platform.OS === 'ios') {
          await Calendar.requestCalendarPermissionsAsync().catch(() => {});
        }
        await Calendar.createEventInCalendarAsync({
          title: f.summary || 'Event',
          startDate,
          endDate,
          allDay: isDateOnly,
          notes: notes || undefined,
          url: Platform.OS === 'ios' && f.url ? f.url : undefined,
        });
        return;
      } catch (e) {}

      // Fallback mở trực tiếp ứng dụng Lịch mặc định của thiết bị
      if (Platform.OS === 'ios') {
        const sec = Math.floor((startDate.getTime() - Date.UTC(2001, 0, 1)) / 1000);
        Linking.openURL(`calshow:${sec}`).catch(() =>
          Linking.openURL('calshow:').catch(() => Alert.alert('Calendar', 'Could not open Calendar app.'))
        );
      } else {
        Linking.openURL(`content://com.android.calendar/time/${startDate.getTime()}`).catch(() =>
          Alert.alert('Calendar', 'Could not open Calendar app.')
        );
      }
    }];
    case 'barcode': return null;
    default: return ['Open', () => open(item.value)];
  }
}

export default function ResultScreen({ route, navigation }) {
  const item = route.params.item;
  const theme = useTheme();
  const actions = useItemActions();
  const [menu, setMenu] = useState(null);
  const barcode = item.type === 'barcode';
  const title = barcode ? 'Barcode' : typeLabel(item.type);
  const fields = barcode ? [] : TYPES[item.type].fields.filter((fd) => item.fields[fd.key]);
  const act = primaryAction(item);
  const save = async () => { try { await saveToGallery([await imageFile(item)]); } catch (e) { Alert.alert('Error', 'Could not save the image.'); } };
  const share = async () => { try { await shareFile(await imageFile(item), 'image/png'); } catch (e) { Alert.alert('Error', 'Could not share the image.'); } };
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Header title={title} onBack={() => navigation.goBack()} right={<TouchableOpacity hitSlop={12} onPress={() => setMenu(item)}><Ionicons name="ellipsis-horizontal" size={22} color={theme.text} /></TouchableOpacity>} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        <View style={[st.card, { backgroundColor: theme.card, borderColor: theme.line }]}>
          <View style={st.codeWrap}>
            <CodeView item={item} size={barcode ? 160 : 130} />
          </View>
          <View style={st.acts}>
            <TouchableOpacity style={st.btnAct} onPress={save} activeOpacity={0.85}>
              <Ionicons name="download-outline" size={19} color="#fff" style={{ marginRight: 6 }} />
              <Text style={st.btnActText}>Save Image</Text>
            </TouchableOpacity>
            <TouchableOpacity style={st.btnAct} onPress={share} activeOpacity={0.85}>
              <Ionicons name="share-social-outline" size={19} color="#fff" style={{ marginRight: 6 }} />
              <Text style={st.btnActText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {barcode ? (
          <View style={{ marginTop: 20 }}>
            <Text style={[st.sectionLabel, { color: theme.text }]}>Code</Text>
            <View style={[st.codeBox, { backgroundColor: theme.field }]}>
              <Text style={[st.codeValue, { color: theme.text }]} numberOfLines={1}>
                {item.fields?.number || item.value || ''}
              </Text>
              <TouchableOpacity
                onPress={() => copy(item.fields?.number || item.value)}
                hitSlop={12}
                style={st.copyBtn}
              >
                <Ionicons name="copy-outline" size={20} color={theme.sub} />
              </TouchableOpacity>
            </View>

            <Text style={[st.sectionLabel, { color: theme.text, marginTop: 22, marginBottom: 12 }]}>Search on</Text>
            <View style={st.grid}>
              {ENGINES.map((eng) => (
                <TouchableOpacity
                  key={eng.name}
                  style={[st.engCard, { backgroundColor: theme.field }]}
                  activeOpacity={0.8}
                  onPress={() => open(eng.url + encodeURIComponent(item.fields?.number || item.value))}
                >
                  <Image source={eng.icon} style={st.engIcon} resizeMode="contain" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : item.type === 'wifi' ? (
          <View style={{ marginTop: 16 }}>
            <View style={{ marginBottom: 14 }}>
              <Label>Wifi</Label>
              <View style={[st.calInputBox, st.wifiBox, { backgroundColor: theme.field }]}>
                <Ionicons name="wifi" size={20} color={theme.text} style={{ marginRight: 10 }} />
                <View style={st.divider} />
                <Text style={[st.calText, { color: item.fields?.ssid ? theme.text : theme.sub, flex: 1, marginLeft: 10 }]} numberOfLines={1}>
                  {item.fields?.ssid || 'Type network name here'}
                </Text>
              </View>
            </View>

            <View style={{ marginBottom: 14 }}>
              <Label>Password</Label>
              <View style={[st.calInputBox, st.wifiBox, { backgroundColor: theme.field }]}>
                <Ionicons name="ellipsis-horizontal" size={20} color={theme.text} style={{ marginRight: 10 }} />
                <View style={st.divider} />
                <Text style={[st.calText, { color: item.fields?.password ? theme.text : theme.sub, flex: 1, marginLeft: 10 }]} numberOfLines={1}>
                  {item.fields?.password || 'Type password here'}
                </Text>
                {item.fields?.password ? (
                  <TouchableOpacity onPress={() => copy(item.fields?.password)} hitSlop={10}>
                    <Ionicons name="copy-outline" size={18} color={theme.sub} />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            {/* Segment Encryption: None, WEP, WPA/WPA2 */}
            <View style={{ marginBottom: 14 }}>
              <Label>Encryption</Label>
              <View style={[st.segBox, { backgroundColor: theme.segment }]}>
                {['None', 'WEP', 'WPA/WPA2'].map((enc) => {
                  const currentEnc = (item.fields?.encryption || 'NONE').toUpperCase();
                  const isMatch =
                    (enc === 'None' && (currentEnc === 'NONE' || currentEnc === 'NOPASS' || currentEnc === '')) ||
                    (enc === 'WEP' && currentEnc === 'WEP') ||
                    (enc === 'WPA/WPA2' && currentEnc.startsWith('WPA'));
                  return (
                    <View
                      key={enc}
                      style={[
                        st.segTab,
                        isMatch && [st.segTabActive, { backgroundColor: theme.card }]
                      ]}
                    >
                      <Text
                        style={[
                          st.segTabText,
                          { color: isMatch ? theme.text : theme.sub, fontWeight: isMatch ? '600' : '400' }
                        ]}
                      >
                        {enc}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        ) : item.type === 'calendar' ? (
          <View style={{ marginTop: 16 }}>
            <View style={{ marginBottom: 14 }}>
              <Label>Summary</Label>
              <View style={[st.calInputBox, { backgroundColor: theme.field }]}>
                <Text style={[st.calText, { color: item.fields?.summary ? theme.text : theme.sub }]}>
                  {item.fields?.summary || "e.g. John Birthday's"}
                </Text>
              </View>
            </View>

            <View style={{ marginBottom: 14 }}>
              <Label>Description</Label>
              <View style={[st.calInputBox, { backgroundColor: theme.field, minHeight: 48 }]}>
                <Text style={[st.calText, { color: item.fields?.description ? theme.text : theme.sub }]}>
                  {item.fields?.description || 'Enter description'}
                </Text>
              </View>
            </View>

            <View style={{ marginBottom: 14 }}>
              <Label>URL</Label>
              <View style={[st.calInputBox, { backgroundColor: theme.field }]}>
                <Text style={[st.calText, { color: item.fields?.url ? theme.text : theme.sub }]} numberOfLines={1}>
                  {item.fields?.url || 'e.g. www.example.com'}
                </Text>
              </View>
            </View>

            {/* Start Date và End Date nằm song song 2 cột ngang nhau đúng ảnh Figma */}
            <View style={st.dateRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Label>Start Date</Label>
                <View style={[st.calDateBox, { backgroundColor: theme.field }]}>
                  <Text style={[st.calText, { color: item.fields?.start ? theme.text : theme.sub }]} numberOfLines={1}>
                    {item.fields?.start || 'Select a date'}
                  </Text>
                </View>
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Label>End Date</Label>
                <View style={[st.calDateBox, { backgroundColor: theme.field }]}>
                  <Text style={[st.calText, { color: item.fields?.end ? theme.text : theme.sub }]} numberOfLines={1}>
                    {item.fields?.end || 'Select a date'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View style={{ marginTop: 16 }}>
            {fields.map((fd) => (
              <View key={fd.key} style={{ marginBottom: 12 }}>
                <Label>{fd.label}</Label>
                <Field icon={fd.icon} value={item.fields[fd.key]} multiline={fd.multi || fd.key === 'url'} copy onCopy={() => copy(item.fields[fd.key])} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      {act ? <View style={[st.bottom, { backgroundColor: theme.bg }]}><PrimaryButton label={act[0]} onPress={act[1]} /></View> : null}
      <ItemMenu item={menu} onClose={() => setMenu(null)} actions={actions} onDeleted={() => navigation.goBack()} />
    </View>
  );
}
const st = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F2F5',
  },
  codeWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    minHeight: 120,
  },
  acts: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
    alignSelf: 'stretch',
  },
  btnAct: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#1E32FA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333842',
    marginBottom: 8,
  },
  codeBox: {
    height: 50,
    borderRadius: 10,
    backgroundColor: '#F3F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  codeValue: {
    fontSize: 16,
    color: '#222834',
    fontWeight: '500',
    flex: 1,
  },
  copyBtn: {
    marginLeft: 10,
    padding: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  engCard: {
    width: '48%',
    height: 60,
    borderRadius: 14,
    backgroundColor: '#F3F6FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    paddingHorizontal: 12,
  },
  engIcon: {
    width: '75%',
    height: 28,
  },
  calInputBox: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  wifiBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 22,
    backgroundColor: '#D1D5DB',
  },
  segBox: {
    height: 40,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
  },
  segTab: {
    flex: 1,
    height: 34,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segTabActive: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segTabText: {
    fontSize: 13,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  calDateBox: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  calText: {
    fontSize: 15,
  },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: 24, backgroundColor: '#fff' },
});
