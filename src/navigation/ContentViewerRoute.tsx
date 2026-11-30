import { useRoute, type RouteProp } from '@react-navigation/native';

import { HtmlViewerScreen, PdfViewerScreen } from '@/features/reader';
import type { ContentType } from '@/shared/types';

import type { RootStackParamList } from './types';

const PDF_TYPES: readonly ContentType[] = ['emergency_plan', 'summary'];

/**
 * Single registered route for both readers (app-design.md §5.4).
 * The route stays one screen; the renderer dispatches on the content type.
 */
export function ContentViewerRoute() {
  const route = useRoute<RouteProp<RootStackParamList, 'ContentViewer'>>();
  const isPdf = PDF_TYPES.includes(route.params.type);

  return isPdf ? <PdfViewerScreen title={route.params.title} /> : <HtmlViewerScreen title={route.params.title} />;
}
