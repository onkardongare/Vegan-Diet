import { store } from '@/store';
import React from 'react';
import { Provider } from 'react-redux';

interface ProvidersProps {
    children: React.ReactNode;
}

/**
 * Root providers wrapper
 * Wraps the app with Redux and any other providers
 */
export function Providers({ children }: ProvidersProps) {
    return (
        <Provider store={store}>
            {children}
        </Provider>
    );
}
