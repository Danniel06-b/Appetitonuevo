// __tests__/Register.test.ts
/**
 * PRUEBA UNITARIA - REGISTRO
 * Prueba 7: Registro exitoso de nuevo usuario
 */

import { registerUser } from '../lib/firebase';

// ============================================
// MOCK DEL SERVICIO DE AUTENTICACIÓN
// ============================================
const AuthService = {
  async register(
    email: string,
    password: string,
    userData?: { name?: string; lastName?: string; phone?: string; address?: string }
  ) {
    const res = await registerUser(email, password, userData);
    if (res.success) return { success: true };
    return { success: false, error: res.error };
  },
};

// ============================================
// PRUEBAS
// ============================================

describe('AuthService - Registro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // PRUEBA 7: Registro exitoso
  // ==========================================
  describe('Prueba 7: Registro exitoso de nuevo usuario', () => {
    
    it('debería registrar correctamente un nuevo usuario con todos los datos', async () => {
      // Arrange
      const mockEmail = 'nuevousuario@appetito.com';
      const mockPassword = 'Password123!';
      const mockUserData = {
        name: 'Juan',
        lastName: 'Pérez',
        phone: '3001234567',
        address: 'Calle 123 #45-67, Bogotá',
      };

      (registerUser as jest.Mock).mockResolvedValue({ success: true });

      // Act
      const result = await AuthService.register(mockEmail, mockPassword, mockUserData);

      // Assert
      expect(result.success).toBe(true);
      expect(registerUser).toHaveBeenCalledWith(mockEmail, mockPassword, mockUserData);
      expect(registerUser).toHaveBeenCalledTimes(1);
    });

    it('debería registrar un usuario solo con datos obligatorios', async () => {
      // Arrange
      const mockEmail = 'minimo@appetito.com';
      const mockPassword = 'SecurePass123';

      (registerUser as jest.Mock).mockResolvedValue({ success: true });

      // Act
      const result = await AuthService.register(mockEmail, mockPassword);

      // Assert
      expect(result.success).toBe(true);
      expect(registerUser).toHaveBeenCalledWith(mockEmail, mockPassword, undefined);
    });

    it('debería fallar si el email ya está registrado', async () => {
      // Arrange
      (registerUser as jest.Mock).mockResolvedValue({
        success: false,
        error: 'auth/email-already-in-use',
      });

      // Act
      const result = await AuthService.register('existente@appetito.com', 'Password123');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('auth/email-already-in-use');
    });

    it('debería fallar si la contraseña es muy débil', async () => {
      // Arrange
      (registerUser as jest.Mock).mockResolvedValue({
        success: false,
        error: 'auth/weak-password',
      });

      // Act
      const result = await AuthService.register('nuevo@appetito.com', '123');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('auth/weak-password');
    });
  });
});

// ============================================
// PRUEBAS DE VALIDACIÓN DEL REGISTRO
// ============================================
describe('RegisterViewModel - Validaciones', () => {
  
  const validateRegistration = (data: {
    nombre: string;
    apellido: string;
    email: string;
    password: string;
    acceptTerms: boolean;
  }): { valid: boolean; error?: string } => {
    if (!data.acceptTerms) {
      return { valid: false, error: 'Debes aceptar los términos y condiciones' };
    }
    if (!data.nombre || !data.apellido || !data.email || !data.password) {
      return { valid: false, error: 'Completa los campos obligatorios' };
    }
    if (!data.email.includes('@')) {
      return { valid: false, error: 'Correo inválido' };
    }
    if (data.password.length < 6) {
      return { valid: false, error: 'La contraseña debe tener mínimo 6 caracteres' };
    }
    return { valid: true };
  };

  describe('Validación de campos de registro', () => {
    
    it('debería validar correctamente datos completos y válidos', () => {
      const result = validateRegistration({
        nombre: 'Juan',
        apellido: 'Pérez',
        email: 'juan@appetito.com',
        password: 'password123',
        acceptTerms: true,
      });

      expect(result.valid).toBe(true);
    });

    it('debería rechazar si no acepta términos y condiciones', () => {
      const result = validateRegistration({
        nombre: 'Juan',
        apellido: 'Pérez',
        email: 'juan@appetito.com',
        password: 'password123',
        acceptTerms: false,
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Debes aceptar los términos y condiciones');
    });

    it('debería rechazar si faltan campos obligatorios', () => {
      const result = validateRegistration({
        nombre: '',
        apellido: 'Pérez',
        email: 'juan@appetito.com',
        password: 'password123',
        acceptTerms: true,
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Completa los campos obligatorios');
    });

    it('debería rechazar email inválido', () => {
      const result = validateRegistration({
        nombre: 'Juan',
        apellido: 'Pérez',
        email: 'juanappetito.com',
        password: 'password123',
        acceptTerms: true,
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Correo inválido');
    });

    it('debería rechazar contraseña menor a 6 caracteres', () => {
      const result = validateRegistration({
        nombre: 'Juan',
        apellido: 'Pérez',
        email: 'juan@appetito.com',
        password: '12345',
        acceptTerms: true,
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('La contraseña debe tener mínimo 6 caracteres');
    });
  });
});
