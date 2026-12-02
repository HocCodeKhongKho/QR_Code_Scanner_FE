import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Header, TypeIcon } from '../ui/kit';
import { C } from '../ui/tokens';
import { GROUPS, TYPES, BARCODE_FORMATS } from '../lib/types';
import { useTheme } from '../store/AppStore';

export default function CreateScreen({ navigation }) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Header title="Create" onBack={() => navigation.navigate('Scanner')} />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {GROUPS.map(([title, items]) => (
          <View key={title} style={{ paddingHorizontal: 16, marginTop: 12 }}>
            <Text style={[st.group, { color: theme.text }]}>{title}</Text>
            <View style={st.grid}>
              {items.map((k) => (
                <TouchableOpacity key={k} style={st.cell} onPress={() => navigation.navigate('Form', { type: k })}>
                  <TypeIcon type={title === 'Barcode' ? 'barcode' : k} size={50} />
                  <Text style={[st.label, { color: theme.sub }]}>{BARCODE_FORMATS[k] ? BARCODE_FORMATS[k].label : TYPES[k].label}</Text>
                </TouchableOpacity>))}
            </View>
          </View>))}
      </ScrollView>
    </View>
  );
}
const st = StyleSheet.create({
  group: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '25%', alignItems: 'center', marginBottom: 14 },
  label: { fontSize: 12, color: C.sub, marginTop: 6 },
});
