import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../ui/kit';
import { useTheme } from '../store/AppStore';

const NIKE_SAMPLE_IMG = require('../../assets/images/nike_sample.jpg');

// Product Verification: hiển thị dữ liệu sản phẩm nhận qua route.params.product
export default function ProductScreen({ route, navigation }) {
  const theme = useTheme();
  const P = route.params.product;
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Header
        title="Product Verification"
        left={
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
            <Ionicons name="close" size={26} color={theme.text} />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={[st.imgWrap, { backgroundColor: theme.field, borderColor: theme.line }]}>
          <Image source={NIKE_SAMPLE_IMG} style={st.img} resizeMode="cover" />
        </View>
        <Text style={[st.name, { color: theme.text }]}>{P.name}</Text>
        <Text style={[st.cat, { color: theme.sub }]}>{P.category}</Text>

        <Text style={[st.h, { color: theme.text }]}>Barcode Formats</Text>
        <Text style={[st.p, { color: theme.sub }]}>{P.formats}</Text>

        <View style={st.rowH}>
          <View>
            <Text style={[st.h, { color: theme.text }]}>Online Stores</Text>
            <Text style={[st.p, { color: theme.sub }]}>Sponsored affiliate online retailers</Text>
          </View>
        </View>

        {P.stores.map(([n, pr]) => (
          <View key={n} style={[st.store, { backgroundColor: theme.field }]}>
            <View style={[st.logo, { backgroundColor: theme.card }]}>
              <Ionicons name="storefront-outline" size={16} color={theme.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: theme.text }}>{n}</Text>
              <Text style={{ fontSize: 13, color: theme.sub }}>{pr}</Text>
            </View>
            <Ionicons name="open-outline" size={18} color={theme.sub} />
          </View>
        ))}

        <Text style={[st.h, { color: theme.text }]}>Description</Text>
        <Text style={[st.p, { color: theme.sub }]}>{P.description}</Text>

        <Text style={[st.h, { color: theme.primary }]}>Features</Text>
        {P.features.map((f) => (
          <Text key={f} style={[st.p, { color: theme.sub, marginTop: 4 }]}>
            • {f}
          </Text>
        ))}

        <View style={{ marginTop: 14 }}>
          {P.specs.map(([k, v]) => (
            <View key={k} style={[st.spec, { borderBottomColor: theme.line }]}>
              <Text style={{ width: 120, color: theme.sub, fontSize: 13 }}>{k}</Text>
              <Text style={{ flex: 1, fontSize: 13, fontWeight: '500', color: theme.text }}>{v}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
const st = StyleSheet.create({
  imgWrap: {
    height: 220,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
  },
  name: { fontSize: 18, fontWeight: '700', marginTop: 14 },
  cat: { fontSize: 13, marginTop: 4 },
  h: { fontSize: 15, fontWeight: '700', marginTop: 18 },
  p: { fontSize: 13, marginTop: 4, lineHeight: 20 },
  rowH: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 4 },
  store: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, padding: 12, marginTop: 8 },
  logo: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  spec: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
});
