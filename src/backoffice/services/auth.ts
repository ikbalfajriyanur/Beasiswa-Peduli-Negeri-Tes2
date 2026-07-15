// Auth service for Back Office (Isolated from public pages)

export interface BackOfficeUser {
  id: number;
  email: string;
  nama_lengkap: string;
  peran: string;
  peran_sesi: 'Admin Pusat' | 'Admin Mitra Sekolah';
  id_sekolah: number | null;
}

const TOKEN_KEY = 'beasiswa_backoffice_token';

export const backOfficeAuth = {
  // Save token to localStorage
  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  // Get token from localStorage
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Remove token from localStorage
  clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  },

  // Check if session exists (client side)
  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  // Fetch current user from server
  async getCurrentUser(): Promise<BackOfficeUser | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const response = await fetch('/api/backoffice/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Token might be invalid or expired
        this.clearToken();
        return null;
      }

      const data = await response.json();
      return data.user || null;
    } catch (err) {
      console.error('Error fetching current backoffice user:', err);
      return null;
    }
  },

  // Login request
  async login(email: string, password: string): Promise<{ success: boolean; error?: string; user?: BackOfficeUser }> {
    try {
      const response = await fetch('/api/backoffice/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Login gagal. Periksa kembali email dan kata sandi Anda.',
        };
      }

      if (data.token) {
        this.setToken(data.token);
      }

      return {
        success: true,
        user: data.user,
      };
    } catch (err) {
      console.error('Login request error:', err);
      return {
        success: false,
        error: 'Tidak dapat terhubung ke server. Pastikan jaringan Anda aktif.',
      };
    }
  },

  // Logout request
  async logout(): Promise<boolean> {
    try {
      const token = this.getToken();
      await fetch('/api/backoffice/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
    } catch (err) {
      console.error('Logout error on server:', err);
    } finally {
      this.clearToken();
    }
    return true;
  },

  // Request forgot password
  async requestForgotPassword(email: string): Promise<{ success: boolean; error?: string; simulatedEmail?: any }> {
    try {
      const response = await fetch('/api/backoffice/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Gagal mengirim permintaan reset kata sandi.',
        };
      }

      return {
        success: true,
        simulatedEmail: data.simulatedEmail,
      };
    } catch (err) {
      console.error('Forgot password request error:', err);
      return {
        success: false,
        error: 'Tidak dapat terhubung ke server. Pastikan jaringan Anda aktif.',
      };
    }
  },

  // Reset password
  async resetPassword(email: string, token: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('/api/backoffice/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Gagal mengatur ulang kata sandi.',
        };
      }

      return {
        success: true,
      };
    } catch (err) {
      console.error('Reset password error:', err);
      return {
        success: false,
        error: 'Tidak dapat terhubung ke server. Pastikan jaringan Anda aktif.',
      };
    }
  }
};
