import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../ui/tokens';
import { PrimaryButton, ItemRow, ItemMenu } from '../ui/kit';
import { describe } from '../lib/codec';
import { useApp, useTheme } from '../store/AppStore';
import { useItemActions } from '../lib/actions';

// Màn tìm kiếm: tìm trong cả mã đã quét và mã đã tạo.
export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { history, created } = useApp();
  const actions = useItemActions();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(null);
  const all = useMemo(() => [...history, ...created].sort((a, b) => b.createdAt - a.createdAt), [history, created]);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase(); if (!k) return all;
    return all.filter((i) => { const d = describe(i); return `${d.title} ${d.sub} ${i.value}`.toLowerCase().includes(k); });
  }, [all, q]);
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: insets.top }}>
      <View style={st.bar}>
        <View style={[st.box, { backgroundColor: theme.field }]}>
          <Ionicons name="search" size={18} color={theme.sub} />
          <TextInput autoFocus value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={theme.sub} style={{ flex: 1, marginLeft: 8, fontSize: 16, color: theme.text }} returnKeyType="search" />
        </View>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginLeft: 14 }}><Text style={{ color: theme.primary, fontSize: 16 }}>Cancel</Text></TouchableOpacity>
      </View>
      <FlatList data={list} keyExtractor={(i) => i.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListEmptyComponent={all.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', paddingTop: 70 }}>
            <Ionicons name="documents-outline" size={84} color="#6B63E6" />
            <Text style={{ fontSize: 17, fontWeight: '700', marginTop: 14, color: theme.text }}>No history yet</Text>
            <Text style={{ fontSize: 13, color: theme.sub, marginTop: 6, textAlign: 'center' }}>Scanned and created codes will appear here.</Text>
            <PrimaryButton style={{ alignSelf: 'stretch', marginTop: 28 }} label="Scan Code" onPress={() => navigation.navigate('Tabs', { screen: 'Scanner' })} />
          </View>
        ) : (<Text style={{ textAlign: 'center', color: theme.sub, marginTop: 60 }}>No results found</Text>)}
        renderItem={({ item }) => <ItemRow item={item} info={describe(item)} onPress={() => navigation.navigate('Result', { item })} onMenu={() => setMenu(item)} />} />
      <ItemMenu item={menu} onClose={() => setMenu(null)} actions={actions} />
    </View>
  );
}
const st = StyleSheet.create({
  bar: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  box: { flex: 1, height: 38, borderRadius: 10, backgroundColor: C.field, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
});
