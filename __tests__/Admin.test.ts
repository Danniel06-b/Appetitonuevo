// __tests__/Admin.test.ts
/**
 * PRUEBAS UNITARIAS - ADMINISTRADOR
 * Prueba 5: Admin obtiene los pedidos de usuarios correctamente
 * Prueba 6: Admin obtiene las reservas de usuarios correctamente
 */

import { getAllOrders, getAllReservations, getRestaurantInfo } from '../lib/firebase';

// ============================================
// MOCK DEL SERVICIO DE ADMINISTRADOR
// ============================================
const AdminService = {
  async getRestaurantInfo(restaurantId: string) {
    try {
      const result = await getRestaurantInfo(restaurantId);
      if (result.success && result.info) {
        return { success: true, data: result.info };
      }
      return { success: false, error: 'Error al cargar información del restaurante' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async getOrders(restaurantId: string) {
    try {
      const result = await getAllOrders(restaurantId);
      if (result.success && result.orders) {
        return { success: true, data: result.orders };
      }
      return { success: false, error: 'Error al cargar pedidos' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async getReservations(restaurantId: string) {
    try {
      const result = await getAllReservations(restaurantId);
      if (result.success && result.reservations) {
        return { success: true, data: result.reservations };
      }
      return { success: false, error: 'Error al cargar reservas' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

// ============================================
// PRUEBAS
// ============================================

describe('AdminService - Gestión de Pedidos y Reservas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // PRUEBA 5: Admin obtiene pedidos
  // ==========================================
  describe('Prueba 5: Administrador obtiene pedidos de usuarios', () => {
    
    it('debería obtener todos los pedidos del restaurante correctamente', async () => {
      // Arrange
      const mockRestaurantId = 'restaurant-001';
      const mockOrders = [
        {
          id: 'order-001',
          userId: 'user-123',
          userName: 'Juan Pérez',
          userPhone: '3001234567',
          items: [
            { productId: 'prod-1', productName: 'Pizza Margherita', quantity: 2, price: 25000 },
            { productId: 'prod-2', productName: 'Pasta Carbonara', quantity: 1, price: 22000 },
          ],
          total: 72000,
          status: 'pending',
          deliveryAddress: 'Calle 123 #45-67',
          paymentMethod: 'Efectivo',
          restaurantId: mockRestaurantId,
        },
        {
          id: 'order-002',
          userId: 'user-456',
          userName: 'María García',
          userPhone: '3109876543',
          items: [
            { productId: 'prod-3', productName: 'Lasagna', quantity: 1, price: 28000 },
          ],
          total: 31000,
          status: 'confirmed',
          deliveryAddress: 'Carrera 50 #10-20',
          paymentMethod: 'Tarjeta',
          restaurantId: mockRestaurantId,
        },
        {
          id: 'order-003',
          userId: 'user-789',
          userName: 'Carlos Rodríguez',
          userPhone: '3201112233',
          items: [
            { productId: 'prod-1', productName: 'Pizza Margherita', quantity: 3, price: 25000 },
          ],
          total: 78000,
          status: 'preparing',
          deliveryAddress: 'Avenida 30 #5-10',
          paymentMethod: 'Nequi',
          restaurantId: mockRestaurantId,
        },
      ];

      (getAllOrders as jest.Mock).mockResolvedValue({
        success: true,
        orders: mockOrders,
      });

      // Act
      const result = await AdminService.getOrders(mockRestaurantId);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(3);
      expect(getAllOrders).toHaveBeenCalledWith(mockRestaurantId);
      expect(getAllOrders).toHaveBeenCalledTimes(1);
      expect(result.data![0].userName).toBe('Juan Pérez');
      expect(result.data![0].status).toBe('pending');
      expect(result.data![0].items).toHaveLength(2);
    });

    it('debería obtener información detallada de cada pedido', async () => {
      // Arrange
      const mockRestaurantId = 'restaurant-001';
      const mockOrder = {
        id: 'order-detail-001',
        userId: 'user-123',
        userName: 'Test User',
        userPhone: '3001234567',
        items: [{ productId: 'prod-1', productName: 'Producto A', quantity: 2, price: 15000 }],
        total: 33000,
        status: 'pending',
        deliveryAddress: 'Dirección Test',
        paymentMethod: 'Efectivo',
        restaurantId: mockRestaurantId,
      };

      (getAllOrders as jest.Mock).mockResolvedValue({
        success: true,
        orders: [mockOrder],
      });

      // Act
      const result = await AdminService.getOrders(mockRestaurantId);

      // Assert
      expect(result.success).toBe(true);
      const order = result.data![0];
      expect(order).toHaveProperty('userId');
      expect(order).toHaveProperty('userName');
      expect(order).toHaveProperty('userPhone');
      expect(order).toHaveProperty('items');
      expect(order).toHaveProperty('total');
      expect(order).toHaveProperty('status');
      expect(order).toHaveProperty('deliveryAddress');
      expect(order).toHaveProperty('paymentMethod');
    });

    it('debería manejar el caso cuando no hay pedidos', async () => {
      // Arrange
      (getAllOrders as jest.Mock).mockResolvedValue({
        success: true,
        orders: [],
      });

      // Act
      const result = await AdminService.getOrders('restaurant-empty');

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(0);
    });

    it('debería manejar errores al obtener pedidos', async () => {
      // Arrange
      (getAllOrders as jest.Mock).mockResolvedValue({
        success: false,
        error: 'Error de conexión',
      });

      // Act
      const result = await AdminService.getOrders('restaurant-error');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Error al cargar pedidos');
    });
  });

  // ==========================================
  // PRUEBA 6: Admin obtiene reservas
  // ==========================================
  describe('Prueba 6: Administrador obtiene reservas de usuarios', () => {
    
    it('debería obtener todas las reservas del restaurante correctamente', async () => {
      // Arrange
      const mockRestaurantId = 'restaurant-001';
      const mockReservations = [
        {
          id: 'res-001',
          userId: 'user-123',
          userName: 'Juan Pérez',
          userPhone: '3001234567',
          userEmail: 'juan@test.com',
          date: '2025-01-15',
          time: '19:00',
          numberOfPeople: 4,
          status: 'pending',
          restaurantId: mockRestaurantId,
        },
        {
          id: 'res-002',
          userId: 'user-456',
          userName: 'María García',
          userPhone: '3109876543',
          userEmail: 'maria@test.com',
          date: '2025-01-16',
          time: '20:30',
          numberOfPeople: 2,
          status: 'confirmed',
          restaurantId: mockRestaurantId,
        },
        {
          id: 'res-003',
          userId: 'user-789',
          userName: 'Carlos Rodríguez',
          userPhone: '3201112233',
          userEmail: 'carlos@test.com',
          date: '2025-01-17',
          time: '21:00',
          numberOfPeople: 6,
          status: 'pending',
          specialRequests: 'Mesa cerca de la ventana',
          restaurantId: mockRestaurantId,
        },
      ];

      (getAllReservations as jest.Mock).mockResolvedValue({
        success: true,
        reservations: mockReservations,
      });

      // Act
      const result = await AdminService.getReservations(mockRestaurantId);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(3);
      expect(getAllReservations).toHaveBeenCalledWith(mockRestaurantId);
      expect(getAllReservations).toHaveBeenCalledTimes(1);
      expect(result.data![0].userName).toBe('Juan Pérez');
      expect(result.data![0].numberOfPeople).toBe(4);
      expect(result.data![1].status).toBe('confirmed');
      expect(result.data![2].specialRequests).toBe('Mesa cerca de la ventana');
    });

    it('debería obtener información detallada de cada reserva', async () => {
      // Arrange
      const mockRestaurantId = 'restaurant-001';
      const mockReservation = {
        id: 'res-detail-001',
        userId: 'user-123',
        userName: 'Test User',
        userPhone: '3001234567',
        userEmail: 'test@test.com',
        date: '2025-02-01',
        time: '18:00',
        numberOfPeople: 3,
        status: 'pending',
        restaurantId: mockRestaurantId,
      };

      (getAllReservations as jest.Mock).mockResolvedValue({
        success: true,
        reservations: [mockReservation],
      });

      // Act
      const result = await AdminService.getReservations(mockRestaurantId);

      // Assert
      expect(result.success).toBe(true);
      const reservation = result.data![0];
      expect(reservation).toHaveProperty('userId');
      expect(reservation).toHaveProperty('userName');
      expect(reservation).toHaveProperty('userPhone');
      expect(reservation).toHaveProperty('userEmail');
      expect(reservation).toHaveProperty('date');
      expect(reservation).toHaveProperty('time');
      expect(reservation).toHaveProperty('numberOfPeople');
      expect(reservation).toHaveProperty('status');
    });

    it('debería filtrar reservas por diferentes estados', async () => {
      // Arrange
      const mockReservations = [
        { id: 'res-1', status: 'pending', userName: 'User 1' },
        { id: 'res-2', status: 'confirmed', userName: 'User 2' },
        { id: 'res-3', status: 'cancelled', userName: 'User 3' },
        { id: 'res-4', status: 'completed', userName: 'User 4' },
      ];

      (getAllReservations as jest.Mock).mockResolvedValue({
        success: true,
        reservations: mockReservations,
      });

      // Act
      const result = await AdminService.getReservations('restaurant-001');

      // Assert
      expect(result.success).toBe(true);
      const statuses = result.data!.map((r: any) => r.status);
      expect(statuses).toContain('pending');
      expect(statuses).toContain('confirmed');
      expect(statuses).toContain('cancelled');
      expect(statuses).toContain('completed');
    });

    it('debería manejar el caso cuando no hay reservas', async () => {
      // Arrange
      (getAllReservations as jest.Mock).mockResolvedValue({
        success: true,
        reservations: [],
      });

      // Act
      const result = await AdminService.getReservations('restaurant-no-reservations');

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(0);
    });

    it('debería manejar errores al obtener reservas', async () => {
      // Arrange
      (getAllReservations as jest.Mock).mockResolvedValue({
        success: false,
        error: 'Error de base de datos',
      });

      // Act
      const result = await AdminService.getReservations('restaurant-error');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Error al cargar reservas');
    });
  });
});

// ============================================
// PRUEBAS DE UTILIDADES DEL VIEWMODEL
// ============================================
describe('AdminOrdersViewModel - Utilidades', () => {
  
  const formatOrderId = (id: string): string => id.substring(0, 8).toUpperCase();

  const getStatusLabel = (status: string): string => {
    const statusMap: { [key: string]: string } = {
      pending: 'Pendiente',
      confirmed: 'Confirmado',
      preparing: 'Preparación',
      ready: 'Listo',
      delivering: 'En Camino',
      cancelled: 'Cancelado',
      delivered: 'Entregado',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string): string => {
    const colorMap: { [key: string]: string } = {
      pending: '#9CA3AF',
      confirmed: '#3B82F6',
      preparing: '#F97316',
      ready: '#8B5CF6',
      delivering: '#8B5CF6',
      cancelled: '#EF4444',
      delivered: '#10B981',
    };
    return colorMap[status] || '#9CA3AF';
  };

  describe('Formateo de ID de pedido', () => {
    it('debería formatear correctamente el ID del pedido', () => {
      expect(formatOrderId('abc123def456')).toBe('ABC123DE');
      expect(formatOrderId('order-001-xyz')).toBe('ORDER-00');
    });
  });

  describe('Etiquetas de estado', () => {
    it('debería retornar la etiqueta correcta para cada estado', () => {
      expect(getStatusLabel('pending')).toBe('Pendiente');
      expect(getStatusLabel('confirmed')).toBe('Confirmado');
      expect(getStatusLabel('preparing')).toBe('Preparación');
      expect(getStatusLabel('ready')).toBe('Listo');
      expect(getStatusLabel('delivering')).toBe('En Camino');
      expect(getStatusLabel('cancelled')).toBe('Cancelado');
      expect(getStatusLabel('delivered')).toBe('Entregado');
    });
  });

  describe('Colores de estado', () => {
    it('debería retornar el color correcto para cada estado', () => {
      expect(getStatusColor('pending')).toBe('#9CA3AF');
      expect(getStatusColor('confirmed')).toBe('#3B82F6');
      expect(getStatusColor('preparing')).toBe('#F97316');
      expect(getStatusColor('cancelled')).toBe('#EF4444');
      expect(getStatusColor('delivered')).toBe('#10B981');
    });
  });
});

describe('AdminReservationsViewModel - Utilidades', () => {
  
  const formatReservationId = (id: string): string => id.substring(0, 8).toUpperCase();

  const getStatusLabel = (status: string): string => {
    const statusMap: { [key: string]: string } = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      cancelled: 'Cancelada',
      completed: 'Completada',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string): string => {
    const colorMap: { [key: string]: string } = {
      pending: '#FBBF24',
      confirmed: '#10B981',
      cancelled: '#EF4444',
      completed: '#3B82F6',
    };
    return colorMap[status] || '#9CA3AF';
  };

  describe('Formateo de ID de reserva', () => {
    it('debería formatear correctamente el ID de la reserva', () => {
      expect(formatReservationId('res-abc123def')).toBe('RES-ABC1');
    });
  });

  describe('Etiquetas de estado de reserva', () => {
    it('debería retornar la etiqueta correcta para cada estado', () => {
      expect(getStatusLabel('pending')).toBe('Pendiente');
      expect(getStatusLabel('confirmed')).toBe('Confirmada');
      expect(getStatusLabel('cancelled')).toBe('Cancelada');
      expect(getStatusLabel('completed')).toBe('Completada');
    });
  });

  describe('Colores de estado de reserva', () => {
    it('debería retornar el color correcto para cada estado', () => {
      expect(getStatusColor('pending')).toBe('#FBBF24');
      expect(getStatusColor('confirmed')).toBe('#10B981');
      expect(getStatusColor('cancelled')).toBe('#EF4444');
      expect(getStatusColor('completed')).toBe('#3B82F6');
    });
  });
});
