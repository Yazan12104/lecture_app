import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import type { RootStackParamList } from '@/navigation/types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  LoadingState,
  ProgressBar,
  Screen,
  StickyFooter,
  Text,
} from '@/shared/components';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import type {
  QuizContentType,
  QuizQuestion,
} from '@/shared/types';
import { directionalIcon } from '@/shared/utils';

import { quizCopy } from '../copy';
import { useQuiz, useQuizProgress } from '../hooks';

const QUESTIONS_PER_PAGE = 10;
const ANSWER_LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];

type QuizScreenProps = {
  contentId: string;
  type: QuizContentType;
  title?: string;
};

export function QuizScreen({ contentId, type, title }: QuizScreenProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, isPending, isError, isOfflineCopy, refetch } = useQuiz(
    type,
    contentId
  );
  const { progress, loaded, chooseAnswer, changePage, reset } =
    useQuizProgress(contentId);
  const [showResult, setShowResult] = useState(false);

  const questions = data?.questions ?? [];
  const pageCount = Math.max(
    1,
    Math.ceil(questions.length / QUESTIONS_PER_PAGE)
  );
  const pageIndex = Math.min(progress.page, pageCount - 1);
  const start = pageIndex * QUESTIONS_PER_PAGE;
  const visibleQuestions = questions.slice(start, start + QUESTIONS_PER_PAGE);
  const answeredCount = Math.min(
    Object.keys(progress.answers).length,
    questions.length
  );
  const ratio = questions.length > 0 ? answeredCount / questions.length : 0;
  const isLastPage = pageIndex >= pageCount - 1;

  const heading = title?.trim() || quizCopy.titles[type];

  const header = (
    <Header
      brand
      title={heading}
      subtitle={data ? quizCopy.countLabel(questions.length) : undefined}
      onBack={() => navigation.goBack()}
    />
  );

  const goToPage = (next: number) => {
    changePage(Math.max(0, Math.min(next, pageCount - 1)));
  };

  if (showResult && data) {
    return (
      <QuizResult
        questions={questions}
        answers={progress.answers}
        title={heading}
        onHeaderBack={() => setShowResult(false)}
        onRetry={() => {
          reset();
          setShowResult(false);
        }}
        onBack={() => navigation.goBack()}
      />
    );
  }

  if (isError) {
    return (
      <Screen>
        {header}
        <View style={styles.centered}>
          <ErrorState
            title={quizCopy.errors.loadTitle}
            body={quizCopy.errors.loadBody}
            onRetry={() => {
              void refetch();
            }}
          />
        </View>
      </Screen>
    );
  }

  if (isPending || !loaded) {
    return (
      <Screen>
        {header}
        <View style={styles.centered}>
          <LoadingState />
        </View>
      </Screen>
    );
  }

  if (questions.length === 0) {
    return (
      <Screen>
        {header}
        <View style={styles.centered}>
          <EmptyState
            brand
            title={quizCopy.emptyTitle}
            body={quizCopy.emptyBody}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {header}

      <ScrollView
        key={`quiz-page-${pageIndex}`}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card tone="primarySoft" style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text variant="bodyStrong">
              {quizCopy.progress(answeredCount, questions.length)}
            </Text>
            <Badge
              label={quizCopy.result.percentage(Math.round(ratio * 100))}
              tone="primary"
            />
          </View>
          <ProgressBar value={ratio} />
          {isOfflineCopy ? (
            <Text variant="caption" color={colors.warningStrong}>
              {quizCopy.offline}
            </Text>
          ) : null}
        </Card>

        {visibleQuestions.map((question, index) => {
          const questionIndex = start + index;

          return (
            <QuestionCard
              key={`${contentId}-${questionIndex}`}
              index={questionIndex}
              question={question}
              selected={progress.answers[questionIndex] as string | undefined}
              onSelect={(answer) => chooseAnswer(questionIndex, answer)}
            />
          );
        })}
      </ScrollView>

      <StickyFooter>
        <View style={styles.pager}>
          <Button
            label={quizCopy.previousPage}
            variant="secondary"
            size="sm"
            icon={directionalIcon.back}
            disabled={pageIndex === 0}
            onPress={() => goToPage(pageIndex - 1)}
            style={styles.pagerButton}
          />

          <Text variant="caption" style={styles.pageLabel}>
            {quizCopy.page(pageIndex + 1, pageCount)}
          </Text>

          {isLastPage ? (
            <Button
              label={quizCopy.showResult}
              size="sm"
              onPress={() => setShowResult(true)}
              style={styles.pagerButton}
            />
          ) : (
            <Button
              label={quizCopy.nextPage}
              size="sm"
              icon={directionalIcon.forward}
              iconPosition="end"
              onPress={() => goToPage(pageIndex + 1)}
              style={styles.pagerButton}
            />
          )}
        </View>
      </StickyFooter>
    </Screen>
  );
}

type QuestionCardProps = {
  index: number;
  question: QuizQuestion;
  selected?: string;
  onSelect: (answer: string) => void;
};

function QuestionCard({
  index,
  question,
  selected,
  onSelect,
}: QuestionCardProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const answered = selected !== undefined;
  const isCorrect = answered && selected === question.right_answer;

  return (
    <Card style={styles.questionCard}>
      <View style={styles.questionTop}>
        <View style={styles.questionNumber}>
          <Text
            variant="bodyStrong"
            color={colors.primaryStrong}
          >
            {index + 1}
          </Text>
        </View>

        {answered ? (
          <Badge
            label={isCorrect ? quizCopy.correct : quizCopy.wrong}
            tone={isCorrect ? 'success' : 'danger'}
            icon={isCorrect ? 'checkmark-circle' : 'close-circle'}
          />
        ) : null}
      </View>

      <Text variant="bodyStrong" style={styles.questionText}>
        {question.question}
      </Text>

      <View style={styles.options}>
        {question.answers.map((answer, optionIndex) => {
          const isSelected = selected === answer;
          const showCorrect = answered && answer === question.right_answer;
          const showWrong =
            answered && isSelected && answer !== question.right_answer;
          const dimmed = answered && !showCorrect && !showWrong;

          return (
            <Pressable
              key={`option-${optionIndex}`}
              accessibilityRole="button"
              accessibilityLabel={answer}
              accessibilityState={{
                disabled: answered,
                selected: isSelected,
              }}
              disabled={answered}
              onPress={() => onSelect(answer)}
              style={({ pressed }) => [
                styles.option,
                showCorrect && styles.optionCorrect,
                showWrong && styles.optionWrong,
                dimmed && styles.optionDimmed,
                pressed && !answered && styles.optionPressed,
              ]}
            >
              <View
                style={[
                  styles.optionLetter,
                  showCorrect && styles.letterCorrect,
                  showWrong && styles.letterWrong,
                ]}
              >
                <Text
                  variant="caption"
                  weight="bold"
                  color={
                    showCorrect || showWrong
                      ? colors.textOnDark
                      : colors.primaryStrong
                  }
                >
                  {ANSWER_LETTERS[optionIndex] ?? `${optionIndex + 1}`}
                </Text>
              </View>

              <Text
                variant="body"
                color={dimmed ? colors.textMuted : colors.text}
                style={styles.optionText}
              >
                {answer}
              </Text>

              {showCorrect ? (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.successStrong}
                />
              ) : null}
              {showWrong ? (
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={colors.dangerStrong}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {answered && question.hint ? (
        <View style={styles.hint}>
          <Ionicons
            name="bulb-outline"
            size={18}
            color={colors.warningStrong}
          />
          <View style={styles.hintBody}>
            <Text
              variant="caption"
              weight="bold"
              color={colors.warningStrong}
            >
              {quizCopy.hintLabel}
            </Text>
            <Text variant="caption" color={colors.warningStrong}>
              {question.hint}
            </Text>
          </View>
        </View>
      ) : null}
    </Card>
  );
}

type QuizResultProps = {
  questions: QuizQuestion[];
  answers: Record<number, string>;
  title: string;
  onHeaderBack: () => void;
  onRetry: () => void;
  onBack: () => void;
};

function QuizResult({
  questions,
  answers,
  title,
  onHeaderBack,
  onRetry,
  onBack,
}: QuizResultProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const total = questions.length;
  const answered = Math.min(Object.keys(answers).length, total);
  const correct = questions.reduce(
    (count, question, index) =>
      answers[index] === question.right_answer ? count + 1 : count,
    0
  );
  const wrong = Math.max(0, answered - correct);
  const unanswered = Math.max(0, total - answered);
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  const review = questions
    .map((question, index) => ({
      question,
      index,
      selected: answers[index] as string | undefined,
    }))
    .filter((item) => item.selected !== item.question.right_answer);

  return (
    <Screen>
      <Header
        title={quizCopy.result.title}
        subtitle={title}
        onBack={onHeaderBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.resultContent}
        showsVerticalScrollIndicator={false}
      >
        <Card tone="primarySoft" style={styles.scoreCard}>
          <Text
            variant="display"
            align="center"
            color={colors.primaryStrong}
          >
            {quizCopy.result.percentage(percent)}
          </Text>
          <Text variant="subtitle" align="center">
            {quizCopy.result.scoreOf(correct, total)}
          </Text>
          <ProgressBar
            value={total > 0 ? correct / total : 0}
            tone="success"
          />
        </Card>

        <View style={styles.stats}>
          <ResultStat
            value={correct}
            label={quizCopy.result.correct}
            color={colors.successStrong}
            background={colors.successSoft}
          />
          <ResultStat
            value={wrong}
            label={quizCopy.result.wrong}
            color={colors.dangerStrong}
            background={colors.dangerSoft}
          />
          <ResultStat
            value={unanswered}
            label={quizCopy.result.unanswered}
            color={colors.textMuted}
            background={colors.surfaceMuted}
          />
        </View>

        {wrong === 0 && unanswered === 0 ? (
          <Card tone="primarySoft" style={styles.perfect}>
            <Ionicons
              name="trophy-outline"
              size={24}
              color={colors.primaryStrong}
            />
            <Text variant="bodyStrong" color={colors.primaryStrong}>
              {quizCopy.result.perfect}
            </Text>
          </Card>
        ) : null}

        <Text variant="subtitle">{quizCopy.result.reviewTitle}</Text>

        {review.length === 0 ? (
          <Card>
            <Text variant="body" color={colors.textMuted}>
              {quizCopy.result.noWrong}
            </Text>
          </Card>
        ) : (
          review.map((item) => (
            <Card key={`review-${item.index}`}>
              <Text variant="caption">
                {quizCopy.questionNumber(item.index + 1)}
              </Text>
              <Text variant="bodyStrong" style={styles.reviewQuestion}>
                {item.question.question}
              </Text>

              <View style={styles.reviewRow}>
                <Text variant="caption" color={colors.textMuted}>
                  {quizCopy.result.yourAnswer}
                </Text>
                <Text
                  variant="body"
                  color={
                    item.selected ? colors.dangerStrong : colors.textMuted
                  }
                >
                  {item.selected ?? quizCopy.result.notAnswered}
                </Text>
              </View>

              <View style={styles.reviewRow}>
                <Text variant="caption" color={colors.textMuted}>
                  {quizCopy.result.correctAnswer}
                </Text>
                <Text variant="body" color={colors.successStrong}>
                  {item.question.right_answer}
                </Text>
              </View>
            </Card>
          ))
        )}

        <Button
          label={quizCopy.result.retry}
          onPress={onRetry}
          fullWidth
          size="lg"
        />
        <Button
          label={quizCopy.result.back}
          onPress={onBack}
          variant="ghost"
          fullWidth
        />
      </ScrollView>
    </Screen>
  );
}

type ResultStatProps = {
  value: number;
  label: string;
  color: string;
  background: string;
};

function ResultStat({ value, label, color, background }: ResultStatProps) {
  const { styles } = useThemedStyles(createStyles);
  return (
    <View style={[styles.stat, { backgroundColor: background }]}>
      <Text variant="headline" align="center" color={color}>
        {value}
      </Text>
      <Text variant="caption" align="center" color={color}>
        {label}
      </Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    centered: {
      flex: 1,
      justifyContent: 'center',
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      padding: gutter,
      paddingBottom: 132,
      gap: spacing.md,
    },
    progressCard: {
      gap: spacing.sm,
    },
    progressTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    questionCard: {
      gap: spacing.md,
    },
    questionTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    questionNumber: {
      width: 36,
      height: 36,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primarySoft,
    },
    questionText: {
      lineHeight: 30,
    },
    options: {
      gap: spacing.sm,
    },
    option: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    optionPressed: {
      backgroundColor: colors.primarySoft,
    },
    optionCorrect: {
      borderColor: colors.success,
      backgroundColor: colors.successSoft,
    },
    optionWrong: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerSoft,
    },
    optionDimmed: {
      borderColor: colors.transparent,
      backgroundColor: colors.surfaceMuted,
    },
    optionLetter: {
      width: 28,
      height: 28,
      borderRadius: radii.circle,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primarySoft,
    },
    letterCorrect: {
      backgroundColor: colors.success,
    },
    letterWrong: {
      backgroundColor: colors.danger,
    },
    optionText: {
      flex: 1,
    },
    hint: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      backgroundColor: colors.warningSoft,
    },
    hintBody: {
      flex: 1,
      gap: spacing.xxs,
    },
    pager: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    pagerButton: {
      flex: 1,
    },
    pageLabel: {
      flexShrink: 0,
    },
    resultContent: {
      padding: gutter,
      paddingBottom: spacing.xxxl,
      gap: spacing.md,
    },
    scoreCard: {
      gap: spacing.sm,
      paddingVertical: spacing.xl,
    },
    stats: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    stat: {
      flex: 1,
      alignItems: 'center',
      gap: spacing.xxs,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      borderRadius: radii.lg,
    },
    perfect: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    reviewQuestion: {
      marginTop: spacing.xxs,
      marginBottom: spacing.sm,
    },
    reviewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingVertical: spacing.xxs,
    },
  })
