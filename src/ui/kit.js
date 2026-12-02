import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, TextInput, useWindowDimensions, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, TYPE } from './tokens';
import { useTheme } from '../store/AppStore';
import CodeView from './CodeView';

export const useS = () => { const { width } = useWindowDimensions(); return (n) => (n * width) / 430; };

export function TypeIcon({ type, size = 48 }) {
  const t = TYPE[type] || TYPE.text;
  if (t.img) return <Image source={t.img} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  const P = { ion: Ionicons, mci: MaterialCommunityIcons, fa5: FontAwesome5 }[t.lib];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
      <P name={t.icon} size={size * 0.5} color="#fff" {...(t.lib === 'fa5' ? { brand: true } : {})} />
    </View>
  );
}
export function Header({ title, onBack, right, left }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: theme.bg }}>
      <View style={[st.header, { borderBottomColor: theme.line }]}>
        <View style={st.hSide}>{left || (onBack && <TouchableOpacity onPress={onBack} hitSlop={10}><Ionicons name="chevron-back" size={24} color={theme.text} /></TouchableOpacity>)}</View>
        <Text style={[st.hTitle, { color: theme.text }]}>{title}</Text>
        <View style={[st.hSide, { alignItems: 'flex-end' }]}>{right}</View>
      </View>
    </View>
  );
}
export const PrimaryButton = ({ label, onPress, icon, disabled, style, flex }) => {
  const theme = useTheme();
  return (
    <TouchableOpacity disabled={disabled} activeOpacity={0.85} onPress={onPress} style={[st.btn, { backgroundColor: disabled ? theme.inactive : theme.primary }, flex && { flex: 1 }, style]}>
      {icon}<Text style={st.btnT}>{label}</Text>
    </TouchableOpacity>
  );
};
export const Label = ({ children, style }) => {
  const theme = useTheme();
  return <Text style={[st.label, { color: theme.text }, style]}>{children}</Text>;
};
export function Field({ icon, value, multiline, copy, onCopy, style }) {
  const theme = useTheme();
  return (
    <View style={[st.field, { backgroundColor: theme.field }, multiline && { minHeight: 80, alignItems: 'flex-start', paddingVertical: 12 }, style]}>
      {icon ? <Ionicons name={icon} size={20} color={theme.text} style={{ marginRight: 10 }} /> : null}
      <Text style={{ flex: 1, color: theme.text, fontSize: 16 }}>{value}</Text>
      {copy ? <TouchableOpacity onPress={onCopy} hitSlop={10}><Ionicons name="copy" size={18} color={theme.sub} /></TouchableOpacity> : null}
    </View>
  );
}
export const Wheel = ({ size = 28 }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderColor: '#ddd' }}>
    {['#FF3B30', '#FFCC00', '#34C759', '#5AC8FA', '#5856D6', '#FF2D55'].map((c, i) => <View key={i} style={{ width: '50%', height: '33.4%', backgroundColor: c }} />)}
  </View>
);

// Lớp phủ nằm trong màn hình (không dùng Modal để tránh lỗi không hiện trên Android).
export function Overlay({ visible, dim = true, onBackdrop, children, align = 'center' }) {
  if (!visible) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 100, elevation: 100, justifyContent: align === 'bottom' ? 'flex-end' : 'center' }, dim && { backgroundColor: 'rgba(0,0,0,0.55)' }]}>
      {onBackdrop ? <TouchableOpacity activeOpacity={1} style={StyleSheet.absoluteFill} onPress={onBackdrop} /> : null}
      {children}
    </View>
  );
}
// Hộp thoại kiểu iOS: tiêu đề, nội dung, đường kẻ, nút xanh.
export function AlertCard({ title, message, button, onPress }) {
  return (
    <View style={st.alert}>
      <View style={{ padding: 18, paddingBottom: 14 }}>
        <Text style={st.aTitle}>{title}</Text>
        <Text style={st.aMsg}>{message}</Text>
      </View>
      <TouchableOpacity onPress={onPress} style={st.aBtn}><Text style={{ color: C.link, fontSize: 17, fontWeight: '500' }}>{button}</Text></TouchableOpacity>
    </View>
  );
}
// Một dòng trong danh sách History / Search.
export function ItemRow({ item, info, selecting, selected, onPress, onMenu }) {
  const theme = useTheme();
  return (
    <TouchableOpacity activeOpacity={0.8} style={[st.card, { backgroundColor: theme.card, shadowColor: theme.isDark ? '#000' : '#000' }]} onPress={onPress}>
      <TypeIcon type={item.type} size={44} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={[st.cT, { color: theme.text }]}>{info.title}</Text>
        <Text style={[st.cS, { color: theme.sub }]} numberOfLines={1}>{info.sub}</Text>
      </View>
      {selecting ? (
        <View style={[st.radio, { borderColor: theme.sub }, selected && { backgroundColor: theme.primary, borderColor: theme.primary }]}>{selected && <Ionicons name="checkmark" size={14} color="#fff" />}</View>
      ) : (
        <TouchableOpacity hitSlop={12} onPress={onMenu}><Ionicons name="ellipsis-horizontal" size={20} color={theme.sub} /></TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}
// Menu của từng dòng (Export Image / Export PDF / Delete).
export function ItemMenu({ item, onClose, actions, onDeleted }) {
  const insets = useSafeAreaInsets();
  const rows = [['image-outline', 'Export Image', () => actions.exportImage([item])], ['document-text-outline', 'Export PDF', () => actions.exportPdf([item])], ['trash-outline', 'Delete', () => { actions.remove([item]); onDeleted && onDeleted(); }, true]];
  return (
    <Overlay visible={!!item} align="bottom" onBackdrop={onClose}>
      <View style={[st.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={{ textAlign: 'center', fontWeight: '700', fontSize: 16, marginBottom: 6 }}>Menu</Text>
        {rows.map(([ic, l, fn, red]) => (
          <TouchableOpacity key={l} style={st.mrow} onPress={() => { onClose(); fn(); }}>
            <Ionicons name={ic} size={20} color={red ? C.danger : C.text} /><Text style={{ marginLeft: 12, fontSize: 15, color: red ? C.danger : C.text }}>{l}</Text>
          </TouchableOpacity>))}
      </View>
    </Overlay>
  );
}
// Bảng chọn màu mã (dùng ở Create và Settings → Default Code Color).
const FG = ['#000000', '#D81B8C', '#D50000', '#6CC24A', '#8E8E9A', '#8E24AA', '#1B1FEB', '#F57C00'];
const BG = ['#FFFFFF', '#B8B4F0', '#A8E6C1', '#F7B8C4', '#F9CBA7', '#FFF3B0', '#BFE3F5', '#E0E0E0'];
export function ColorSheet({ visible, fg, bg, onSave, onCancel }) {
  const insets = useSafeAreaInsets();
  const [f, setF] = React.useState(fg); const [b, setB] = React.useState(bg);
  React.useEffect(() => { if (visible) { setF(fg); setB(bg); } }, [visible]);
  const sample = { id: 'p', type: 'text', format: 'qr', value: 'QR Code Scanner', fg: f, bg: b };
  const row = (list, sel, set) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
      {list.map((c) => <TouchableOpacity key={c} onPress={() => set(c)} style={[st.sw, { backgroundColor: c, borderColor: sel === c ? C.primary : '#E5E7EB', borderWidth: sel === c ? 3 : 1 }]} />)}
    </ScrollView>);
  return (
    <Overlay visible={visible} align="bottom">
      <View style={[st.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity onPress={onCancel}><Text style={{ color: C.primary, fontSize: 16 }}>Cancel</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginVertical: 14 }}><CodeView item={sample} size={130} /></View>
        <Label style={{ color: C.text, fontWeight: '600' }}>Foreground color</Label>{row(FG, f, setF)}
        <Label style={{ color: C.text, fontWeight: '600', marginTop: 14 }}>Background color</Label>{row(BG, b, setB)}
        <PrimaryButton label="Save" style={{ marginTop: 20 }} onPress={() => onSave(f, b)} />
      </View>
    </Overlay>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const parseDMY = (s) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec((s || '').trim());
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null;
};
const formatDMY = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
const dayKey = (d) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

export function DatePickerSheet({ visible, value, minDate, title = 'Select Date', onSelect, onClose }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const today = React.useMemo(() => new Date(), []);
  const selectedDate = React.useMemo(() => parseDMY(value), [value]);
  const minD = React.useMemo(() => parseDMY(minDate), [minDate]);
  const [cursor, setCursor] = React.useState(() => {
    const base = selectedDate || minD || today;
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  React.useEffect(() => {
    if (visible) {
      const base = parseDMY(value) || parseDMY(minDate) || new Date();
      setCursor({ year: base.getFullYear(), month: base.getMonth() });
    }
  }, [visible, value, minDate]);

  const shiftMonth = (delta) => {
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(cursor.year, cursor.month, day));
  while (cells.length % 7 !== 0) cells.push(null);

  const minKey = minD ? dayKey(minD) : null;
  const selKey = selectedDate ? dayKey(selectedDate) : null;
  const todayKey = dayKey(today);

  return (
    <Overlay visible={visible} align="bottom" onBackdrop={onClose}>
      <View style={[st.sheet, { backgroundColor: theme.card, paddingBottom: insets.bottom + 18 }]}>
        <View style={st.dpHead}>
          <TouchableOpacity onPress={onClose} hitSlop={10}>
            <Text style={{ color: theme.sub, fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>{title}</Text>
          <TouchableOpacity
            onPress={() => {
              const target = minKey && todayKey < minKey ? minD : today;
              onSelect(formatDMY(target));
            }}
            hitSlop={10}
          >
            <Text style={{ color: theme.primary, fontSize: 15, fontWeight: '600' }}>Today</Text>
          </TouchableOpacity>
        </View>

        <View style={st.dpNav}>
          <TouchableOpacity onPress={() => shiftMonth(-12)} hitSlop={8} style={st.dpNavBtn}>
            <Ionicons name="play-back-outline" size={16} color={theme.sub} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => shiftMonth(-1)} hitSlop={8} style={st.dpNavBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </TouchableOpacity>
          <Text style={[st.dpMonth, { color: theme.text }]}>
            {MONTHS[cursor.month]} {cursor.year}
          </Text>
          <TouchableOpacity onPress={() => shiftMonth(1)} hitSlop={8} style={st.dpNavBtn}>
            <Ionicons name="chevron-forward" size={20} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => shiftMonth(12)} hitSlop={8} style={st.dpNavBtn}>
            <Ionicons name="play-forward-outline" size={16} color={theme.sub} />
          </TouchableOpacity>
        </View>

        <View style={st.dpGrid}>
          {WEEKDAYS.map((w) => (
            <View key={w} style={st.dpCell}>
              <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '600' }}>{w}</Text>
            </View>
          ))}
          {cells.map((d, idx) => {
            if (!d) return <View key={`e-${idx}`} style={st.dpCell} />;
            const k = dayKey(d);
            const disabled = minKey !== null && k < minKey;
            const isSel = selKey === k;
            const isToday = todayKey === k;
            return (
              <TouchableOpacity
                key={k}
                disabled={disabled}
                onPress={() => onSelect(formatDMY(d))}
                style={st.dpCell}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    st.dpDay,
                    isToday && !isSel && { borderWidth: 1, borderColor: theme.primary },
                    isSel && { backgroundColor: theme.primary },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: isSel || isToday ? '600' : '400',
                      color: isSel ? '#FFFFFF' : disabled ? theme.line : theme.text,
                    }}
                  >
                    {d.getDate()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Overlay>
  );
}
const st = StyleSheet.create({
  header: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  hSide: { width: 64 }, hTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: C.text },
  btn: { height: 48, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  btnT: { color: '#fff', fontWeight: '600', fontSize: 16 },
  label: { fontSize: 12, color: C.sub, marginBottom: 6 },
  field: { minHeight: 48, borderRadius: 8, backgroundColor: C.field, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  alert: { backgroundColor: '#fff', borderRadius: 16, marginHorizontal: 28, overflow: 'hidden' },
  aTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center', color: '#2B2B2B', marginBottom: 6 },
  aMsg: { fontSize: 16, textAlign: 'center', color: '#2B2B2B', lineHeight: 22 },
  aBtn: { height: 52, alignItems: 'center', justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#C7C7CC' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  cT: { fontSize: 15, fontWeight: '600', color: C.text }, cS: { fontSize: 12, color: C.sub, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#C4C4CC', alignItems: 'center', justifyContent: 'center' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18 },
  mrow: { flexDirection: 'row', alignItems: 'center', height: 46 },
  sw: { width: 40, height: 40, borderRadius: 20 },
  dpHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  dpNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  dpNavBtn: { padding: 6 },
  dpMonth: { fontSize: 16, fontWeight: '700', flex: 1, textAlign: 'center' },
  dpGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dpCell: { width: '14.2857%', height: 40, alignItems: 'center', justifyContent: 'center' },
  dpDay: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
