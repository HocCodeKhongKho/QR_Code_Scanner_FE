import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Header, ItemRow } from '../ui/kit';
import { describe } from '../lib/codec';
import { useApp } from '../store/AppStore';
import { C } from '../ui/tokens';

// Danh sách các mã vừa quét trong một phiên Multi Scan (hiện sau khi bấm Done).
export default function MultiResultScreen({ route, navigation }) {
  const items = route.params.items;
  const { settings } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Header
        title={`Multi Scan (${items.length})`}
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10} style={{ paddingHorizontal: 8, paddingVertical: 4 }}>
            <Text style={{ color: C.primary, fontSize: 16, fontWeight: '600' }}>Done</Text>
          </TouchableOpacity>
        }
      />
      {!settings.saveHistory ? <Text style={{ textAlign: 'center', color: '#6B7280', fontSize: 12, padding: 8 }}>Save to History is off, these codes are not saved.</Text> : null}
      <FlatList data={items} keyExtractor={(i) => i.id} contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => <ItemRow item={item} info={describe(item)} onPress={() => navigation.navigate('Result', { item })} onMenu={() => navigation.navigate('Result', { item })} />} />
    </View>
  );
}
