import { registerSW } from 'virtual:pwa-register';

export const setupServiceWorkerUpdater = (onNeedRefresh: () => void) => {
  registerSW({
    onNeedRefresh() {
      onNeedRefresh();
    },
    onOfflineReady() {
    },
  });
};