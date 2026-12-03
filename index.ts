import 'react-native-gesture-handler';

import { registerRootComponent } from 'expo';

import App from './src/app/App';
import { applyRtlDirection } from './src/shared/utils/rtl';

// Must run before `registerRootComponent` renders anything. On native the
// first launch needs one reload for I18nManager to flip; it persists after.
applyRtlDirection();

registerRootComponent(App);
