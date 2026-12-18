import { useRoute, type RouteProp } from '@react-navigation/native';

import { QuizScreen } from '@/features/quiz';
import { PdfViewerScreen } from '@/features/reader';

import type { RootStackParamList } from './types';

/**
 * Single registered route for every content type (app-design.md §5.4).
 * The route stays one screen; the renderer dispatches on the content type.
 */
export function ContentViewerRoute() {
  const route = useRoute<RouteProp<RootStackParamList, 'ContentViewer'>>();
  const { contentId, type, title, subjectName } = route.params;

  if (type === 'past_exam' || type === 'question_bank') {
    return (
      <QuizScreen contentId={contentId} type={type} title={title} />
    );
  }

  return (
    <PdfViewerScreen
      contentId={contentId}
      type={type}
      title={title}
      subjectName={subjectName}
    />
  );
}
