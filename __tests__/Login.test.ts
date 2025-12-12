// __tests__/Login.test.ts
/**
 * PRUEBAS UNITARIAS - LOGIN
 * Prueba 1: Login exitoso con credenciales válidas
 * Prueba 2: Login fallido con credenciales inválidas
 */

import { loginUser } from '../lib/firebase';

// ============================================
// MOCK DEL SERVICIO DE AUTENTICACIÓN
// ============================================
const AuthService = {
  async login(email: string, password: string) {
    const res = await loginUser(email, password);
    if (res.success) {
      return { success: true, data: { email } };
    }
    return { success: false, error: res.error };
  },
};

// ============================================
// PRUEBAS
// ============================================

describe('AuthService - Login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // PRUEBA 1: Login exitoso
  // ==========================================
  describe('Prueba 1: Login exitoso con credenciales válidas', () => {
    
    it('debería retornar success=true cuando las credenciales son correctas', async () => {
      // Arrange
      const mockEmail = 'usuario@appetito.com';
      const mockPassword = 'password123';
      
      (loginUser as jest.Mock).mockResolvedValue({
        success: true,
        user: { uid: 'user-123', email: mockEmail },
      });

      // Act
      const result = await AuthService.login(mockEmail, mockPassword);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ email: mockEmail });
      expect(loginUser).toHaveBeenCalledWith(mockEmail, mockPassword);
      expect(loginUser).toHaveBeenCalledTimes(1);
    });

    it('debería llamar a Firebase con los parámetros correctos', async () => {
      // Arrange
      const testEmail = 'test@example.com';
      const testPassword = 'testPassword';
      
      (loginUser as jest.Mock).mockResolvedValue({
        success: true,
        user: { uid: '123', email: testEmail },
      });

      // Act
      await AuthService.login(testEmail, testPassword);

      // Assert
      expect(loginUser).toHaveBeenCalledWith(testEmail, testPassword);
    });
  });

  // ==========================================
  // PRUEBA 2: Login fallido
  // ==========================================
  describe('Prueba 2: Login fallido con credenciales inválidas', () => {
    
    it('debería retornar success=false cuando el usuario no existe', async () => {
      // Arrange
      (loginUser as jest.Mock).mockResolvedValue({
        success: false,
        error: 'auth/user-not-found',
      });

      // Act
      const result = await AuthService.login('noexiste@appetito.com', 'wrongpass');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('auth/user-not-found');
    });

    it('debería retornar success=false cuando la contraseña es incorrecta', async () => {
      // Arrange
      (loginUser as jest.Mock).mockResolvedValue({
        success: false,
        error: 'auth/wrong-password',
      });

      // Act
      const result = await AuthService.login('usuario@appetito.com', 'wrongpassword');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('auth/wrong-password');
    });

    it('debería retornar success=false cuando el email es inválido', async () => {
      // Arrange
      (loginUser as jest.Mock).mockResolvedValue({
        success: false,
        error: 'auth/invalid-email',
      });

      // Act
      const result = await AuthService.login('emailinvalido', 'password123');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('auth/invalid-email');
    });
  });
});

// ============================================
// PRUEBAS DE VALIDACIÓN
// ============================================
describe('LoginViewModel - Validaciones', () => {
  
  const validateEmail = (email: string): boolean => email.includes('@');
  
  const validateFields = (email: string, password: string): boolean => {
    return !!(email && password);
  };

  describe('Validación de Email', () => {
    it('debería validar correctamente un email válido', () => {
      expect(validateEmail('usuario@appetito.com')).toBe(true);
      expect(validateEmail('admin@restaurant.co')).toBe(true);
    });

    it('debería rechazar un email sin @', () => {
      expect(validateEmail('usuarioappetito.com')).toBe(false);
      expect(validateEmail('admin')).toBe(false);
    });
  });

  describe('Validación de campos requeridos', () => {
    it('debería fallar si el email está vacío', () => {
      expect(validateFields('', 'password123')).toBe(false);
    });

    it('debería fallar si la contraseña está vacía', () => {
      expect(validateFields('user@test.com', '')).toBe(false);
    });

    it('debería pasar si ambos campos tienen valor', () => {
      expect(validateFields('user@test.com', 'password123')).toBe(true);
    });
  });
});
