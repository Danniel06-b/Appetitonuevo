// __tests__/Reservation.test.ts
/**
 * PRUEBA UNITARIA - RESERVAS
 * Prueba 3: Usuario puede realizar una reserva exitosa
 */

import { createReservation, getAllRestaurants } from '../lib/firebase';

// ============================================
// MOCK DEL SERVICIO DE RESERVAS
// ============================================
const ReservationService = {
  async getRestaurants() {
    try {
      const result = await getAllRestaurants();
      if (result.success && result.restaurants) {
        return { success: true, data: result.restaurants };
      }
      return { success: false, error: 'No se pudieron cargar los restaurantes' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async createReservation(reservationData: any, restaurantId: string) {
    try {
      const result = await createReservation(reservationData, restaurantId);
      return result;
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

// ============================================
// PRUEBAS
// ============================================

describe('ReservationService - Crear Reserva', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // PRUEBA 3: Reserva exitosa
  // ==========================================
  describe('Prueba 3: Usuario puede realizar una reserva exitosa', () => {
    
    it('debería crear una reserva correctamente con todos los datos válidos', async () => {
      // Arrange
      const mockRestaurantId = 'restaurant-001';
      const mockReservationData = {
        userId: 'test-user-123',
        userName: 'Juan Pérez',
        userPhone: '3001234567',
        userEmail: 'usuario@appetito.com',
        date: '2025-01-15',
        time: '19:00',
        numberOfPeople: 4,
        status: 'pending',
        restaurantId: mockRestaurantId,
      };

      const mockReservationId = 'reservation-abc123';

      (createReservation as jest.Mock).mockResolvedValue({
        success: true,
        reservationId: mockReservationId,
      });

      // Act
      const result = await ReservationService.createReservation(
        mockReservationData,
        mockRestaurantId
      );

      // Assert
      expect(result.success).toBe(true);
      expect(result.reservationId).toBe(mockReservationId);
      expect(createReservation).toHaveBeenCalledWith(mockReservationData, mockRestaurantId);
      expect(createReservation).toHaveBeenCalledTimes(1);
    });

    it('debería pasar los datos correctos del usuario a Firebase', async () => {
      // Arrange
      const mockRestaurantId = 'restaurant-002';
      const mockReservationData = {
        userId: 'user-456',
        userName: 'María García',
        userPhone: '3109876543',
        userEmail: 'maria@appetito.com',
        date: '2025-02-20',
        time: '20:30',
        numberOfPeople: 2,
        status: 'pending',
        restaurantId: mockRestaurantId,
      };

      (createReservation as jest.Mock).mockResolvedValue({
        success: true,
        reservationId: 'res-789',
      });

      // Act
      await ReservationService.createReservation(mockReservationData, mockRestaurantId);

      // Assert
      expect(createReservation).toHaveBeenCalledWith(
        expect.objectContaining({
          userName: 'María García',
          userEmail: 'maria@appetito.com',
          numberOfPeople: 2,
        }),
        mockRestaurantId
      );
    });

    it('debería manejar diferentes cantidades de personas', async () => {
      const mockRestaurantId = 'restaurant-003';
      const cantidades = [1, 5, 10];
      
      for (const cantidad of cantidades) {
        (createReservation as jest.Mock).mockResolvedValue({
          success: true,
          reservationId: `res-${cantidad}`,
        });

        const result = await ReservationService.createReservation(
          {
            userId: 'user-123',
            userName: 'Test User',
            userPhone: '3001234567',
            userEmail: 'test@test.com',
            date: '2025-03-01',
            time: '18:00',
            numberOfPeople: cantidad,
            status: 'pending',
            restaurantId: mockRestaurantId,
          },
          mockRestaurantId
        );

        expect(result.success).toBe(true);
      }
    });

    it('debería manejar el error cuando falla la creación de reserva', async () => {
      // Arrange
      (createReservation as jest.Mock).mockResolvedValue({
        success: false,
        error: 'Error de conexión con el servidor',
      });

      // Act
      const result = await ReservationService.createReservation(
        { userId: 'user-123', date: '2025-03-01' },
        'restaurant-error'
      );

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Error de conexión con el servidor');
    });
  });
});

// ============================================
// PRUEBAS DE VALIDACIÓN DE RESERVA
// ============================================
describe('MakeReservationViewModel - Validaciones', () => {
  
  const validateReservationForm = (data: {
    date: Date | undefined;
    time: string;
    numberOfPeople: string;
    name: string;
    email: string;
    phone: string;
  }): { valid: boolean; error?: string } => {
    if (!data.date) return { valid: false, error: 'Por favor selecciona una fecha' };
    if (!data.time) return { valid: false, error: 'Por favor selecciona una hora' };
    if (!data.numberOfPeople) return { valid: false, error: 'Por favor selecciona el número de personas' };
    if (!data.name.trim()) return { valid: false, error: 'Por favor ingresa tu nombre' };
    if (!data.email.trim()) return { valid: false, error: 'Por favor ingresa tu email' };
    if (!data.phone.trim()) return { valid: false, error: 'Por favor ingresa tu teléfono' };
    return { valid: true };
  };

  describe('Validación de campos de reserva', () => {
    
    it('debería validar correctamente una reserva con todos los datos', () => {
      const result = validateReservationForm({
        date: new Date('2025-01-15'),
        time: '19:00',
        numberOfPeople: '4',
        name: 'Juan Pérez',
        email: 'juan@test.com',
        phone: '3001234567',
      });

      expect(result.valid).toBe(true);
    });

    it('debería rechazar si falta la fecha', () => {
      const result = validateReservationForm({
        date: undefined,
        time: '19:00',
        numberOfPeople: '4',
        name: 'Juan Pérez',
        email: 'juan@test.com',
        phone: '3001234567',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Por favor selecciona una fecha');
    });

    it('debería rechazar si falta la hora', () => {
      const result = validateReservationForm({
        date: new Date('2025-01-15'),
        time: '',
        numberOfPeople: '4',
        name: 'Juan Pérez',
        email: 'juan@test.com',
        phone: '3001234567',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Por favor selecciona una hora');
    });

    it('debería rechazar si falta el número de personas', () => {
      const result = validateReservationForm({
        date: new Date('2025-01-15'),
        time: '19:00',
        numberOfPeople: '',
        name: 'Juan Pérez',
        email: 'juan@test.com',
        phone: '3001234567',
      });

      expect(result.valid).toBe(false);
      expect(result.error).toBe('Por favor selecciona el número de personas');
    });
  });
});

// ============================================
// PRUEBAS DE OBTENER RESTAURANTES
// ============================================
describe('ReservationService - Obtener Restaurantes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('debería obtener la lista de restaurantes disponibles', async () => {
    // Arrange
    const mockRestaurants = [
      { id: 'rest-001', name: 'Restaurante Italiano' },
      { id: 'rest-002', name: 'Restaurante Mexicano' },
    ];

    (getAllRestaurants as jest.Mock).mockResolvedValue({
      success: true,
      restaurants: mockRestaurants,
    });

    // Act
    const result = await ReservationService.getRestaurants();

    // Assert
    expect(result.success).toBe(true);
    expect(result.data).toHaveLength(2);
  });
});
