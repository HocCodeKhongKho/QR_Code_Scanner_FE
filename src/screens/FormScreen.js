import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, PrimaryButton, Label, Wheel, ColorSheet, DatePickerSheet } from '../ui/kit';
import { C } from '../ui/tokens';
import { TYPES, BARCODE_FORMATS, isBarcodeFormat } from '../lib/types';
import { isValid, itemFromForm, parseDateTime } from '../lib/codec';
import { useApp, useTheme } from '../store/AppStore';

export default function FormScreen({ route, navigation }) {
  const type = route.params.type;
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { settings, addCreated } = useApp();
  const bar = isBarcodeFormat(type);
  const def = bar ? null : TYPES[type];
  const title = bar ? BARCODE_FORMATS[type].label : def.formTitle || def.label;
  const [values, setValues] = useState(type === 'wifi' ? { encryption: 'None' } : {});
  const [colors, setColors] = useState({ fg: settings.fg, bg: settings.bg });
  const [pick, setPick] = useState(false);
  const [dateField, setDateField] = useState(null); // 'start' | 'end' | null
  const set = (k, v) => setValues((x) => ({ ...x, [k]: v }));
  const valid = isValid(type, values); // Chưa hợp lệ thì nút Create Code bị vô hiệu hóa (không báo lỗi)

  const importContact = async () => {
    try {
      const Contacts = require('expo-contacts');
      const r = await Contacts.presentContactPickerAsync();
      if (!r) return;
      const full = (await Contacts.getContactByIdAsync(r.id)) || r;
      setValues({
        firstName: full.firstName || '', lastName: full.lastName || '',
        phone: (full.phoneNumbers && full.phoneNumbers[0] && full.phoneNumbers[0].number) || '',
        email: (full.emails && full.emails[0] && full.emails[0].email) || '',
        organization: full.company || '', title: full.jobTitle || '', nickname: full.nickname || '',
        address: (full.addresses && full.addresses[0] && [full.addresses[0].street, full.addresses[0].city].filter(Boolean).join(', ')) || '',
        notes: full.note || '',
      });
    } catch (e) { Alert.alert('Contacts', 'Could not read contacts. Please allow access to Contacts.'); }
  };
  const create = () => {
    if (!valid) return;
    const item = itemFromForm(type, values, colors);
    addCreated(item);
    navigation.replace('Result', { item });
  };
  const num = bar ? BARCODE_FORMATS[type] : null;
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Header title={title} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          {!bar && def.importBtn ? <TouchableOpacity onPress={importContact} style={st.imp}><Text style={{ color: '#fff', fontWeight: '600' }}>{def.importBtn}</Text></TouchableOpacity> : null}
          {bar ? (
            <View>
              <View style={[st.banner, { backgroundColor: theme.isDark ? '#1E293B' : '#E8E9FD', borderColor: theme.line }]}><Ionicons name="information-circle-outline" size={18} color={theme.primary} /><Text style={{ color: theme.primary, marginLeft: 8, fontSize: 13 }}>Please, insert {num.digits} numbers in the field</Text></View>
              <Label>Enter Code</Label>
              <TextInput value={values.number || ''} onChangeText={(t) => set('number', t.replace(/\D/g, '').slice(0, num.digits))} placeholder={num.ph} placeholderTextColor={theme.sub} keyboardType="number-pad" style={[st.input, { backgroundColor: theme.field, color: theme.text }]} />
              <Text style={{ alignSelf: 'flex-end', fontSize: 11, color: theme.sub, marginTop: 4 }}>{(values.number || '').length}/{num.digits}</Text>
            </View>
          ) : type === 'wifi' ? (
            <View>
              <View style={{ marginBottom: 14 }}>
                <Label>Wifi</Label>
                <View style={[st.row, { backgroundColor: theme.field }]}>
                  <Ionicons name="wifi" size={20} color={theme.text} style={{ marginRight: 10 }} />
                  <View style={{ width: 1, height: 22, backgroundColor: theme.line, marginRight: 10 }} />
                  <TextInput
                    value={values.ssid || ''}
                    onChangeText={(t) => set('ssid', t)}
                    placeholder="Type network name here"
                    placeholderTextColor={theme.sub}
                    style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: theme.text }}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 14 }}>
                <Label>Password</Label>
                <View style={[st.row, { backgroundColor: theme.field }]}>
                  <Ionicons name="key-outline" size={20} color={theme.text} style={{ marginRight: 10 }} />
                  <View style={{ width: 1, height: 22, backgroundColor: theme.line, marginRight: 10 }} />
                  <TextInput
                    value={values.password || ''}
                    onChangeText={(t) => set('password', t)}
                    placeholder="Type password here"
                    placeholderTextColor={theme.sub}
                    secureTextEntry
                    style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: theme.text }}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 14 }}>
                <Label>Encryption</Label>
                <View style={{ flexDirection: 'row', backgroundColor: theme.segment, borderRadius: 8, padding: 3 }}>
                  {['None', 'WEP', 'WPA/WPA2'].map((enc) => {
                    const sel = (values.encryption || 'None') === enc;
                    return (
                      <TouchableOpacity
                        key={enc}
                        onPress={() => set('encryption', enc)}
                        style={[
                          { flex: 1, height: 34, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
                          sel && { backgroundColor: theme.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 }
                        ]}
                      >
                        <Text style={{ fontSize: 13, color: sel ? theme.text : theme.sub, fontWeight: sel ? '600' : '400' }}>
                          {enc}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          ) : type === 'calendar' ? (
            <View>
              <View style={{ marginBottom: 14 }}>
                <Label>Summary</Label>
                <View style={[st.row, { backgroundColor: theme.field }]}>
                  <TextInput
                    value={values.summary || ''}
                    onChangeText={(t) => set('summary', t)}
                    placeholder="e.g. John Birthday's"
                    placeholderTextColor={theme.sub}
                    style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: theme.text }}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 14 }}>
                <Label>Description</Label>
                <View style={[st.row, { backgroundColor: theme.field, minHeight: 80, alignItems: 'flex-start', paddingTop: 10 }]}>
                  <TextInput
                    value={values.description || ''}
                    onChangeText={(t) => set('description', t)}
                    placeholder="Enter description"
                    placeholderTextColor={theme.sub}
                    multiline
                    style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: theme.text }}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 14 }}>
                <Label>URL</Label>
                <View style={[st.row, { backgroundColor: theme.field }]}>
                  <TextInput
                    value={values.url || ''}
                    onChangeText={(t) => set('url', t)}
                    placeholder="e.g. www.example.com"
                    placeholderTextColor={theme.sub}
                    keyboardType="url"
                    autoCapitalize="none"
                    style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: theme.text }}
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Label>Start Date</Label>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => { Keyboard.dismiss(); setDateField('start'); }}
                    style={[st.row, { backgroundColor: theme.field, justifyContent: 'space-between' }]}
                  >
                    <Text style={{ flex: 1, fontSize: 15, color: values.start ? theme.text : theme.sub }} numberOfLines={1}>
                      {values.start || 'Select a date'}
                    </Text>
                    <Ionicons name="calendar-outline" size={18} color={theme.sub} style={{ marginLeft: 6 }} />
                  </TouchableOpacity>
                </View>

                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Label>End Date</Label>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => { Keyboard.dismiss(); setDateField('end'); }}
                    style={[st.row, { backgroundColor: theme.field, justifyContent: 'space-between' }]}
                  >
                    <Text style={{ flex: 1, fontSize: 15, color: values.end ? theme.text : theme.sub }} numberOfLines={1}>
                      {values.end || 'Select a date'}
                    </Text>
                    <Ionicons name="calendar-outline" size={18} color={theme.sub} style={{ marginLeft: 6 }} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : def.fields.map((fd) => (
            <View key={fd.key} style={{ marginBottom: 14 }}>
              <Label>{fd.label}</Label>
              <View style={[st.row, { backgroundColor: theme.field }, fd.multi && { minHeight: 96, alignItems: 'flex-start', paddingTop: 10 }]}>
                {fd.icon ? <Ionicons name={fd.icon} size={20} color={theme.text} style={{ marginRight: 10 }} /> : null}
                <TextInput value={values[fd.key] || ''} onChangeText={(t) => set(fd.key, t)} placeholder={fd.ph} placeholderTextColor={theme.sub} multiline={fd.multi}
                  keyboardType={fd.kb || 'default'} autoCapitalize={fd.kb ? 'none' : 'sentences'} autoCorrect={false} style={{ flex: 1, fontSize: 16, paddingVertical: 8, color: theme.text }} />
              </View>
            </View>))}
        </ScrollView>
        <View style={[st.bottom, { backgroundColor: theme.bg, paddingBottom: insets.bottom + 12 }]}>
          {!bar ? <TouchableOpacity onPress={() => setPick(true)} style={{ alignSelf: 'center', marginBottom: 10 }}><Wheel /></TouchableOpacity> : null}
          <PrimaryButton label="Create Code" disabled={!valid} onPress={create} />
        </View>
      </KeyboardAvoidingView>
      <ColorSheet visible={pick} fg={colors.fg} bg={colors.bg} onCancel={() => setPick(false)} onSave={(fg, bg) => { setColors({ fg, bg }); setPick(false); }} />
      <DatePickerSheet
        visible={!!dateField}
        title={dateField === 'start' ? 'Start Date' : 'End Date'}
        value={dateField ? values[dateField] : ''}
        minDate={dateField === 'end' ? values.start : undefined}
        onClose={() => setDateField(null)}
        onSelect={(dStr) => {
          if (dateField === 'start') {
            const newStart = parseDateTime(dStr);
            const curEnd = parseDateTime(values.end);
            setValues((x) => ({
              ...x,
              start: dStr,
              end: curEnd && newStart && curEnd < newStart ? '' : x.end,
            }));
          } else if (dateField === 'end') {
            set('end', dStr);
          }
          setDateField(null);
        }}
      />
    </View>
  );
}
const st = StyleSheet.create({
  row: { minHeight: 48, borderRadius: 8, backgroundColor: C.field, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  input: { height: 48, borderRadius: 8, backgroundColor: C.field, paddingHorizontal: 12, fontSize: 16 },
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8E9FD', borderRadius: 6, padding: 10, marginBottom: 14, borderWidth: 1, borderColor: '#C9CBFA' },
  imp: { height: 44, borderRadius: 8, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  bottom: { paddingHorizontal: 16, paddingTop: 10, backgroundColor: '#fff' },
});
