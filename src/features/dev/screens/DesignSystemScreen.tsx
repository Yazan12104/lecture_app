import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackParamList } from '@/navigation';
import {
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  Chip,
  Divider,
  EmptyState,
  ErrorState,
  Header,
  IconButton,
  ListRow,
  LoadingState,
  PriceTag,
  ProgressBar,
  Screen,
  Skeleton,
  Text,
  TextField,
} from '@/shared/components';
import { commonCopy } from '@/shared/copy';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

export function DesignSystemScreen() {
  const { colors, styles } = useThemedStyles(createStyles);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const swatches = [
    { label: 'navy', color: colors.navy },
    { label: 'primary', color: colors.primary },
    { label: 'success', color: colors.success },
    { label: 'warning', color: colors.warning },
    { label: 'danger', color: colors.danger },
    { label: 'info', color: colors.info },
    { label: 'mint', color: colors.accentMint },
    { label: 'peach', color: colors.accentPeach },
  ];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('secret123');
  const [note, setNote] = useState('');
  const [selectedChip, setSelectedChip] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.content}>
      <Header
        title="نظام التصميم"
        subtitle="B0 — المراجعة البصرية"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.body}>
        <Section title="الخطوط">
          <Text variant="display">عنوان كبير</Text>
          <Text variant="title">عنوان الصفحة</Text>
          <Text variant="headline">عنوان فرعي</Text>
          <Text variant="subtitle">نص تمهيدي</Text>
          <Text variant="body">
            هذا نص عربي للقراءة الطويلة، يوضح ارتفاع السطر وتناسق الكلمات داخل
            الفقرة.
          </Text>
          <Text variant="bodyStrong">نص مؤكد</Text>
          <Text variant="label">تسمية حقل</Text>
          <Text variant="caption">ملاحظة صغيرة أسفل الحقل</Text>
        </Section>

        <Section title="الألوان">
          <View style={styles.swatches}>
            {swatches.map((item) => (
              <View key={item.label} style={styles.swatchItem}>
                <View style={[styles.swatch, { backgroundColor: item.color }]} />
                <Text variant="caption">{item.label}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="الأزرار">
          <Button label="متابعة" onPress={() => undefined} />
          <Button
            label="زر ثانوي"
            variant="secondary"
            icon="bookmark-outline"
            onPress={() => undefined}
          />
          <Button label="زر شفاف" variant="ghost" onPress={() => undefined} />
          <Button
            label="زر داكن"
            variant="dark"
            icon="arrow-back"
            iconPosition="end"
            onPress={() => undefined}
          />
          <Button
            label="إجراء خطير"
            variant="danger"
            onPress={() => undefined}
          />
          <View style={styles.row}>
            <Button
              label="صغير"
              size="sm"
              disabled
              onPress={() => undefined}
            />
            <Button label="جارٍ…" loading onPress={() => undefined} />
          </View>
          <Button
            label="عرض كل المواد"
            variant="secondary"
            fullWidth
            size="lg"
            onPress={() => undefined}
          />
        </Section>

        <Section title="الحقول">
          <TextField
            label="الاسم الكامل"
            placeholder="اكتب اسمك"
            value={name}
            onChangeText={setName}
            icon="person-outline"
          />
          <TextField
            label="رقم الهاتف"
            placeholder="09xxxxxxxx"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            icon="call-outline"
            hint="أدخل الرقم الذي سجّلت به"
          />
          <TextField
            label="كلمة المرور"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            icon="lock-closed-outline"
          />
          <TextField
            label="رقم التحويل"
            value=""
            onChangeText={() => undefined}
            error="رقم التحويل مستخدم من قبل"
            icon="receipt-outline"
          />
          <TextField
            label="ملاحظة"
            placeholder="اكتب ملاحظتك"
            value={note}
            onChangeText={setNote}
            multiline
          />
        </Section>

        <Section title="الشارات والفلاتر">
          <View style={styles.wrap}>
            <Badge label="مجاناً" tone="success" />
            <Badge label="مقفلة" tone="warning" icon="lock-closed" />
            <Badge label="قيد المراجعة" tone="info" />
            <Badge label="مرفوض" tone="danger" />
            <Badge label="مفتوحة" tone="primary" variant="solid" />
          </View>
          <View style={styles.wrap}>
            {[0, 1, 2].map((index) => (
              <Chip
                key={index}
                label={index === 0 ? 'الكل' : index === 1 ? 'خطط الطوارئ' : 'الملخصات'}
                selected={selectedChip === index}
                onPress={() => setSelectedChip(index)}
              />
            ))}
          </View>
        </Section>

        <Section title="الصفوف والقوائم">
          <Card padded={false}>
            <ListRow
              title="الخطة السنوية"
              subtitle="12 صفحة · مجاناً"
              leading={<Avatar name="خطة" size={40} />}
              onPress={() => undefined}
            />
            <ListRow
              title="ملخص الفصل الأول"
              subtitle="8 صفحات"
              leading={<Avatar name="ملخص" size={40} tone="navy" />}
              onPress={() => undefined}
            />
            <ListRow
              title="إعدادات الحساب"
              subtitle="اللغة، الإشعارات، الأمان"
              leading={<Avatar name="حساب" size={40} tone="navy" />}
              onPress={() => undefined}
              last
            />
          </Card>
        </Section>

        <Section title="البطاقات">
          <Card>
            <Text variant="subtitle">مادة علم النفس العام</Text>
            <Text variant="caption">PSY101 · 3 ساعات معتمدة</Text>
            <View style={styles.spread}>
              <PriceTag amount={25000} size="lg" />
              <Badge label="مقفلة" tone="warning" icon="lock-closed" />
            </View>
            <Divider style={styles.divider} />
            <Text variant="caption">أكملت 45%</Text>
            <ProgressBar value={0.45} style={styles.progress} />
          </Card>
          <Card tone="navy">
            <Text variant="subtitle" color={colors.textOnDark}>
              بطاقة داكنة
            </Text>
            <Text variant="caption" color={colors.textOnDarkMuted}>
              تستخدم في لوحات الأقسام والرؤوس.
            </Text>
          </Card>
        </Section>

        <Section title="الحالات">
          <Card padded={false}>
            <EmptyState
              icon="folder-open-outline"
              title="لا توجد مواد بعد"
              body="ستظهر موادك هنا بعد إتمام التسجيل."
              actionLabel={commonCopy.actions.seeAll}
              onAction={() => undefined}
            />
          </Card>
          <Card padded={false}>
            <ErrorState onRetry={() => undefined} />
          </Card>
          <Card padded={false}>
            <LoadingState />
          </Card>
          <Card>
            <View style={styles.skeletonStack}>
              <Skeleton width="60%" height={18} />
              <Skeleton width="100%" height={12} />
              <Skeleton width="80%" height={12} />
            </View>
          </Card>
        </Section>

        <Section title="الأوراق السفلية">
          <Button
            label="افتح ورقة تجريبية"
            variant="secondary"
            onPress={() => setSheetOpen(true)}
          />
        </Section>

        <Section title="الاتجاه">
          <Card>
            <ListRow
              title="سهم التقدم"
              trailing={
                <IconButton
                  icon="chevron-back"
                  label="التالي"
                  onPress={() => undefined}
                />
              }
            />
            <ListRow
              title="سهم الرجوع"
              trailing={
                <IconButton
                  icon="chevron-forward"
                  label="رجوع"
                  onPress={() => undefined}
                />
              }
              last
            />
            <Text variant="caption" style={styles.rtlNote}>
              الأسهم لا تنعكس تلقائياً؛ يُستخدم `directionalIcon` دائماً.
            </Text>
          </Card>
        </Section>
      </View>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="فتح المادة"
      >
        <Text variant="body" color={colors.textMuted}>
          ورقة سفلية تمهيدية للترقية والدفع. المحتوى الحقيقي يأتي في B2/B4.
        </Text>
        <Button
          label="إغلاق"
          variant="secondary"
          style={styles.sheetButton}
          onPress={() => setSheetOpen(false)}
        />
      </BottomSheet>
    </Screen>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { styles } = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      <Text variant="headline">{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    content: {
      paddingBottom: spacing.giant,
    },
    body: {
      paddingHorizontal: gutter,
      paddingTop: spacing.xl,
      gap: spacing.xxxl,
    },
    section: {
      gap: spacing.md,
    },
    sectionBody: {
      gap: spacing.md,
    },
    row: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    wrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
    },
    swatchItem: {
      alignItems: 'center',
      gap: spacing.xs,
    },
    swatch: {
      width: 44,
      height: 44,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    spread: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
    },
    divider: {
      marginVertical: spacing.md,
    },
    progress: {
      marginTop: spacing.xs,
    },
    skeletonStack: {
      gap: spacing.sm,
    },
    rtlNote: {
      marginTop: spacing.sm,
    },
    sheetButton: {
      marginTop: spacing.lg,
    },
  })
