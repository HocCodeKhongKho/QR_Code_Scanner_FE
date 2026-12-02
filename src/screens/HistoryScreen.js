import React, { useLayoutEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../ui/tokens';
import { PrimaryButton, ItemRow, ItemMenu } from '../ui/kit';
import { describe } from '../lib/codec';
import { useApp, useTheme } from '../store/AppStore';
import { useItemActions } from '../lib/actions';

export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { history, created } = useApp();
  const actions = useItemActions();
  const [tab, setTab] = useState('Scanned');
  const [edit, setEdit] = useState(false);
  const [sel, setSel] = useState([]);
  const [menu, setMenu] = useState(null);
  const data = tab === 'Scanned' ? history : created;

  // Chế độ Edit: ẩn thanh tab dưới để thanh Export/Delete không bị che.
  useLayoutEffect(() => { navigation.setOptions({ tabBarStyle: edit ? { display: 'none' } : undefined }); }, [edit, navigation]);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const stopEdit = () => { setEdit(false); setSel([]); };
  const chosen = useMemo(() => data.filter((d) => sel.includes(d.id)), [data, sel]);
  const run = async (fn, thenExit) => { if (!chosen.length) return; await fn(chosen); if (thenExit) stopEdit(); };
  const switchTab = (t) => { setTab(t); setSel([]); };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: insets.top }}>
      <View style={st.bar}>
        <TouchableOpacity style={{ width: 80 }} onPress={() => (edit ? stopEdit() : setEdit(true))}><Text style={{ color: edit ? theme.primary : theme.text, fontSize: 16 }}>{edit ? 'Cancel' : 'Edit'}</Text></TouchableOpacity>
        <Text style={[st.title, { color: theme.text }]}>History</Text>
        <View style={{ width: 80, alignItems: 'flex-end' }}>
          {edit ? <TouchableOpacity onPress={() => setSel(sel.length === data.length ? [] : data.map((d) => d.id))}><Text style={{ color: theme.text, fontSize: 16 }}>Select All</Text></TouchableOpacity>
            : <TouchableOpacity hitSlop={10} onPress={() => navigation.navigate('Search')}><Ionicons name="search" size={22} color={theme.text} /></TouchableOpacity>}
        </View>
      </View>
      <View style={[st.seg, { backgroundColor: theme.segment }]}>
        {['Scanned', 'Created'].map((t) => (
          <TouchableOpacity key={t} onPress={() => switchTab(t)} style={[st.segI, tab === t && [st.segOn, { backgroundColor: theme.card }]]}><Text style={{ fontSize: 13, color: theme.text, fontWeight: tab === t ? '600' : '400' }}>{t}</Text></TouchableOpacity>))}
      </View>
      <FlatList data={data} keyExtractor={(i) => i.id} contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListEmptyComponent={<Empty tab={tab} navigation={navigation} theme={theme} />}
        renderItem={({ item }) => (
          <ItemRow item={item} info={describe(item)} selecting={edit} selected={sel.includes(item.id)}
            onPress={() => (edit ? toggle(item.id) : navigation.navigate('Result', { item }))} onMenu={() => setMenu(item)} />)} />
      {edit && (
        <View style={[st.actions, { backgroundColor: theme.card, borderTopColor: theme.line, paddingBottom: insets.bottom + 10 }]}>
          <Act icon="image-outline" label="Export Image" off={!sel.length} theme={theme} onPress={() => run(actions.exportImage)} />
          <Act icon="document-text-outline" label="Export PDF" off={!sel.length} theme={theme} onPress={() => run(actions.exportPdf)} />
          <Act icon="trash-outline" label="Delete" red off={!sel.length} theme={theme} onPress={() => run(async (c) => actions.remove(c), true)} />
        </View>)}
      <ItemMenu item={menu} onClose={() => setMenu(null)} actions={actions} />
    </View>
  );
}
const Act = ({ icon, label, red, off, onPress, theme }) => (
  <TouchableOpacity disabled={off} onPress={onPress} style={{ alignItems: 'center', opacity: off ? 0.4 : 1 }}>
    <Ionicons name={icon} size={22} color={red ? (theme?.danger || C.danger) : (theme?.text || C.text)} /><Text style={{ fontSize: 11, marginTop: 2, color: red ? (theme?.danger || C.danger) : (theme?.text || C.text) }}>{label}</Text>
  </TouchableOpacity>
);
function Empty({ tab, navigation, theme }) {
  const scanned = tab === 'Scanned';
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingTop: 80 }}>
      <Ionicons name="scan-outline" size={72} color="#6B63E6" />
      <Text style={{ fontSize: 17, fontWeight: '700', textAlign: 'center', marginTop: 14, color: theme?.text || C.text }}>{scanned ? 'Scanned Codes\nWill Appear Here' : 'Created Codes\nWill Appear Here'}</Text>
      <Text style={{ fontSize: 13, color: theme?.sub || C.sub, textAlign: 'center', marginTop: 8 }}>{scanned ? 'Get started by scanning\nyour first code' : 'Get started by generating\nyour first code'}</Text>
      <PrimaryButton style={{ alignSelf: 'stretch', marginTop: 28 }} label={scanned ? 'Scan Code Now' : 'Create Code Now'} onPress={() => navigation.navigate(scanned ? 'Scanner' : 'Create Code')} />
    </View>
  );
}
const st = StyleSheet.create({
  bar: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  title: { fontSize: 17, fontWeight: '700', color: C.text },
  seg: { flexDirection: 'row', backgroundColor: C.segment, borderRadius: 8, marginHorizontal: 16, padding: 3 },
  segI: { flex: 1, height: 30, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  actions: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: '#fff' },
});
