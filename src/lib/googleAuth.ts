export interface GoogleUserProfile {
  name: string;
  email: string;
  photoURL?: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => GoogleTokenClient;
        };
      };
    };
  }
}

export function requestGoogleProfile(): Promise<GoogleUserProfile> {
  return new Promise((resolve, reject) => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      reject(new Error('Google Client ID is not configured'));
      return;
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      reject(new Error('Google Sign-In is still loading. Please try again in a second.'));
      return;
    }

    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          reject(new Error(tokenResponse.error_description || 'Google sign-in was cancelled'));
          return;
        }
        try {
          const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          });
          if (!res.ok) {
            reject(new Error('Failed to fetch Google account info'));
            return;
          }
          const profile = (await res.json()) as {
            name?: string;
            email?: string;
            picture?: string;
          };
          if (!profile.email) {
            reject(new Error('Google account email is unavailable'));
            return;
          }
          resolve({
            name: profile.name || profile.email.split('@')[0],
            email: profile.email,
            photoURL: profile.picture,
          });
        } catch {
          reject(new Error('Failed to load Google profile'));
        }
      },
      error_callback: (err) => {
        reject(new Error(err?.message || 'Google sign-in popup was closed'));
      },
    });

    client.requestAccessToken({ prompt: 'select_account' });
  });
}
