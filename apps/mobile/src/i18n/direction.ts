import { reloadAppAsync } from 'expo';
import { I18nManager, Platform } from 'react-native';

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
    await reloadAppAsync('layout direction changed');
  } catch {
    // If reloading is unavailable the new direction applies on next launch.
    return false;
  }
  return true;
}
