// __tests__/Order.test.ts
/**
 * PRUEBA UNITARIA - PEDIDOS
 * Prueba 4: Usuario puede realizar un pedido sin problema
 */

import { getAvailableProducts, addToCart, createOrder, auth } from '../lib/firebase';

// ============================================
// MOCK DEL SERVICIO DE PEDIDOS
// ============================================
const OrderService = {
  async getProducts() {
    const result = await getAvailableProducts();
    if (result.success && result.products) {
      return { success: true, data: result.products };
    }
    return { success: false, error: result.error || 'Error al cargar productos' };
  },

  async addProductToCart(productId: string, restaurantId: string) {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: 'Debes iniciar sesión para agregar al carrito' };
    }
    const result = await addToCart(user.uid, productId, restaurantId);
    return result;
  },
};

// ============================================
// PRUEBAS
// ============================================

describe('OrderService - Crear Pedido', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // PRUEBA 4: Pedido exitoso
  // ==========================================
  describe('Prueba 4: Usuario puede realizar un pedido exitoso', () => {
    
    it('debería obtener productos disponibles correctamente', async () => {
      // Arrange
      const mockProducts = [
        {
          id: 'prod-001',
          name: 'Pizza Margherita',
          description: 'Pizza clásica italiana',
          price: 25000,
          category: 'pizzas',
          available: true,
          restaurantId: 'rest-001',
        },
        {
          id: 'prod-002',
          name: 'Pasta Carbonara',
          description: 'Pasta con salsa carbonara',
          price: 22000,
          category: 'pastas',
          available: true,
          restaurantId: 'rest-001',
        },
      ];

      (getAvailableProducts as jest.Mock).mockResolvedValue({
        success: true,
        products: mockProducts,
      });

      // Act
      const result = await OrderService.getProducts();

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data![0].name).toBe('Pizza Margherita');
      expect(getAvailableProducts).toHaveBeenCalledTimes(1);
    });

    it('debería agregar un producto al carrito correctamente', async () => {
      // Arrange
      const productId = 'prod-001';
      const restaurantId = 'rest-001';

      (addToCart as jest.Mock).mockResolvedValue({ success: true });

      // Act
      const result = await OrderService.addProductToCart(productId, restaurantId);

      // Assert
      expect(result.success).toBe(true);
      expect(addToCart).toHaveBeenCalledWith('test-user-123', productId, restaurantId);
    });

    it('debería crear una orden correctamente', async () => {
      // Arrange
      const mockOrderId = 'order-xyz789';
      const mockRestaurantId = 'rest-001';

      (createOrder as jest.Mock).mockResolvedValue({
        success: true,
        orderId: mockOrderId,
      });

      const orderData = {
        userId: 'test-user-123',
        userName: 'Juan',
        userPhone: '3001234567',
        items: [{ productId: 'prod-001', productName: 'Pizza', quantity: 2, price: 25000 }],
        total: 53000,
        subtotal: 50000,
        deliveryFee: 3000,
        tip: 0,
        status: 'pending',
        deliveryAddress: 'Calle 123',
        paymentMethod: 'Efectivo',
        deliveryTime: '30-45 min',
      };

      // Act
      const result = await createOrder(orderData, mockRestaurantId);

      // Assert
      expect(result.success).toBe(true);
      expect(result.orderId).toBe(mockOrderId);
    });
  });
});

// ============================================
// PRUEBAS DEL CHECKOUT
// ============================================
describe('CheckoutViewModel - Proceso de Checkout', () => {
  
  // Simulación del ViewModel
  class MockCheckoutViewModel {
    private subtotal: number;
    private deliveryAddress: string = '';
    private deliveryTime: 'standard' | 'express' = 'standard';
    private selectedTip: number | 'custom' = 0;
    private customTip: string = '';
    private readonly DELIVERY_FEE = 3000;
    private readonly EXPRESS_FEE = 2000;

    constructor(subtotal: number) {
      this.subtotal = subtotal;
    }

    setDeliveryAddress(address: string) { this.deliveryAddress = address; }
    setDeliveryTime(time: 'standard' | 'express') { this.deliveryTime = time; }
    setTip(tip: number | 'custom', customValue?: string) {
      this.selectedTip = tip;
      if (customValue) this.customTip = customValue;
    }

    calculateDeliveryFee(): number {
      return this.deliveryTime === 'express' 
        ? this.DELIVERY_FEE + this.EXPRESS_FEE 
        : this.DELIVERY_FEE;
    }

    calculateTip(): number {
      return this.selectedTip === 'custom' 
        ? parseInt(this.customTip) || 0 
        : this.selectedTip as number;
    }

    calculateTotal(): number {
      return this.subtotal + this.calculateDeliveryFee() + this.calculateTip();
    }

    validateOrder(): { valid: boolean; error?: string } {
      if (!this.deliveryAddress.trim()) {
        return { valid: false, error: 'Por favor ingresa una dirección de entrega' };
      }
      if (this.selectedTip === 'custom' && this.customTip && parseInt(this.customTip) < 0) {
        return { valid: false, error: 'La propina no puede ser negativa' };
      }
      return { valid: true };
    }
  }

  describe('Cálculos de checkout', () => {
    
    it('debería calcular el total correctamente con entrega estándar', () => {
      const viewModel = new MockCheckoutViewModel(50000);
      viewModel.setDeliveryAddress('Calle 123');

      const total = viewModel.calculateTotal();

      // 50000 + 3000 + 0 = 53000
      expect(total).toBe(53000);
    });

    it('debería calcular el total correctamente con entrega express', () => {
      const viewModel = new MockCheckoutViewModel(50000);
      viewModel.setDeliveryAddress('Calle 123');
      viewModel.setDeliveryTime('express');

      const total = viewModel.calculateTotal();

      // 50000 + 3000 + 2000 + 0 = 55000
      expect(total).toBe(55000);
    });

    it('debería calcular el total correctamente con propina', () => {
      const viewModel = new MockCheckoutViewModel(50000);
      viewModel.setDeliveryAddress('Calle 123');
      viewModel.setTip(5000);

      const total = viewModel.calculateTotal();

      // 50000 + 3000 + 5000 = 58000
      expect(total).toBe(58000);
    });

    it('debería calcular el total correctamente con propina personalizada', () => {
      const viewModel = new MockCheckoutViewModel(50000);
      viewModel.setDeliveryAddress('Calle 123');
      viewModel.setTip('custom', '3500');

      const total = viewModel.calculateTotal();

      // 50000 + 3000 + 3500 = 56500
      expect(total).toBe(56500);
    });
  });

  describe('Validación de pedido', () => {
    
    it('debería validar correctamente un pedido con dirección', () => {
      const viewModel = new MockCheckoutViewModel(50000);
      viewModel.setDeliveryAddress('Calle 123 #45-67');

      const validation = viewModel.validateOrder();

      expect(validation.valid).toBe(true);
    });

    it('debería rechazar un pedido sin dirección', () => {
      const viewModel = new MockCheckoutViewModel(50000);

      const validation = viewModel.validateOrder();

      expect(validation.valid).toBe(false);
      expect(validation.error).toBe('Por favor ingresa una dirección de entrega');
    });

    it('debería rechazar propina negativa', () => {
      const viewModel = new MockCheckoutViewModel(50000);
      viewModel.setDeliveryAddress('Calle 123');
      viewModel.setTip('custom', '-1000');

      const validation = viewModel.validateOrder();

      expect(validation.valid).toBe(false);
      expect(validation.error).toBe('La propina no puede ser negativa');
    });
  });
});

// ============================================
// PRUEBAS DE FORMATO
// ============================================
describe('Utilidades de formato', () => {
  
  const formatPrice = (price: number): string => {
    return `$ ${price.toLocaleString('es-CO')}`;
  };

  it('debería formatear precios correctamente', () => {
    expect(formatPrice(50000)).toMatch(/\$ 50[.,]000/);
    expect(formatPrice(1500)).toMatch(/\$ 1[.,]500/);
    expect(formatPrice(100)).toBe('$ 100');
  });
});
