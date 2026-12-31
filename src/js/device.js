// The few things that differ between the browser and the Android app.
import { App } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle, registerPlugin } from '@capacitor/core';

export const isAndroidApp = Capacitor.isNativePlatform();

// Written in android/app/src/main/java/.../SaveFilePlugin.java
const SaveFile = registerPlugin('SaveFile');

/** Saves text as a file the person keeps. Resolves to false if they back out. */
export async function saveFile(filename, text) {
  if (isAndroidApp) return (await SaveFile.save({ filename, text })).saved;

  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

/** Keeps the clock and battery icons readable over a dark or light screen. */
export function setDarkScreen(isDark) {
  if (!isAndroidApp) return;
  SystemBars.setStyle({ style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
}

/** Android's back button: closes a dialog, then goes back, then leaves the app. */
export function handleBackButton(isStartScreen) {
  if (!isAndroidApp) return;
  App.addListener('backButton', ({ canGoBack }) => {
    const dialog = document.querySelector('dialog[open]');
    if (dialog) dialog.close();
    else if (isStartScreen()) App.minimizeApp();
    else if (canGoBack) history.back();
    else location.replace('#today');
  });
}
