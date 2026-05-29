// PWAInstallButtonWrapper.tsx
import React, { useRef, useImperativeHandle, forwardRef } from 'react';
import PWAInstallButton from './PWAInstallButton';

export interface PWAInstallButtonRef {
  install: () => void;
}

const PWAInstallButtonWrapper:React.FC = forwardRef<PWAInstallButtonRef>((props, ref) => {
  
  const installHandlerRef = useRef<() => void>();

  // Intercept the install function
  const Component = () => {
    const Original = PWAInstallButton as any;
    return (
      <Original
        __captureInstallHandler={(fn: () => void) => {
          installHandlerRef.current = fn;
        }}
      />
    );
  };

  useImperativeHandle(ref, () => ({
    install: () => {
      installHandlerRef.current?.();
    },
  }));

  return <Component />;
});

//this function to be Implement later

export default PWAInstallButtonWrapper;
