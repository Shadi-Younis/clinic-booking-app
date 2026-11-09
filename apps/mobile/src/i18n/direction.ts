import { DevSettings, I18nManager, Platform } from 'react-native';
import * as Updates from 'expo-updates';

/**
 * React Native fixes layout direction at startup. When the language switches
 * between RTL (ar/he) and LTR (en) on native, we flip the flag and reload once.
 * Returns true if a reload was triggered.
 */
export async function applyDirection(rtl: boolean): Promise<boolean> {
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    return false;
  }
  if (I18nManager.isRTL === rtl) return false;
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(rtl);
  try {
    await Updates.reloadAsync();
  } catch {
    if (__DEV__) DevSettings.reload();
  }
  return true;
}
