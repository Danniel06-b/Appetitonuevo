// __tests__/Cart.test.ts
/**
 * PRUEBA UNITARIA - CARRITO
 * Prueba 8: Funcionamiento correcto del carrito de compras
 */

import { getCartItems, updateCartItemQuantity, removeFromCart } from '../lib/firebase';

// ============================================
// MOCK DEL SERVICIO DE CARRITO
// ============================================
const CartService = {
  async getCartItems() {
    const result = await getCartItems();
    if (result.success && result.items) {
      return { success: true, data: result.items };
    }
    return { success: false, error: result.error || 'Error al cargar el carrito' };
  },

  async updateQuantity(productId: string, quantity: number) {
    const result = await updateCartItemQuantity(productId, quantity);
    return result;
  },

  async removeItem(productId: string) {
    const result = await removeFromCart(productId);
    return result;
  },
};

// ============================================
// PRUEBAS
// ============================================

describe('CartService - Gestión del Carrito', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // PRUEBA 8: Funcionamiento del carrito
  // ==========================================
  describe('Prueba 8: Funcionamiento del carrito de compras', () => {
    
    it('debería obtener los items del carrito correctamente', async () => {
      // Arrange
      const mockCartItems = [
        {
          id: 'prod-001',
          name: 'Pizza Margherita',
          price: 25000,
          restaurant: 'Restaurante Italiano',
          image: 'https://example.com/pizza.jpg',
          quantity: 2,
          restaurantId: 'rest-001',
        },
        {
          id: 'prod-002',
          name: 'Pasta Carbonara',
          price: 22000,
          restaurant: 'Restaurante Italiano',
          image: 'https://example.com/pasta.jpg',
          quantity: 1,
          restaurantId: 'rest-001',
        },
      ];

      (getCartItems as jest.Mock).mockResolvedValue({
        success: true,
        items: mockCartItems,
      });

      // Act
      const result = await CartService.getCartItems();

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data![0].name).toBe('Pizza Margherita');
      expect(result.data![0].quantity).toBe(2);
      expect(getCartItems).toHaveBeenCalledTimes(1);
    });

    it('debería actualizar la cantidad de un producto', async () => {
      // Arrange
      const productId = 'prod-001';
      const newQuantity = 3;

      (updateCartItemQuantity as jest.Mock).mockResolvedValue({ success: true });

      // Act
      const result = await CartService.updateQuantity(productId, newQuantity);

      // Assert
      expect(result.success).toBe(true);
      expect(updateCartItemQuantity).toHaveBeenCalledWith(productId, newQuantity);
    });

    it('debería eliminar un producto del carrito', async () => {
      // Arrange
      const productId = 'prod-001';

      (removeFromCart as jest.Mock).mockResolvedValue({ success: true });

      // Act
      const result = await CartService.removeItem(productId);

      // Assert
      expect(result.success).toBe(true);
      expect(removeFromCart).toHaveBeenCalledWith(productId);
    });

    it('debería manejar carrito vacío', async () => {
      // Arrange
      (getCartItems as jest.Mock).mockResolvedValue({
        success: true,
        items: [],
      });

      // Act
      const result = await CartService.getCartItems();

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(0);
    });

    it('debería manejar errores al cargar el carrito', async () => {
      // Arrange
      (getCartItems as jest.Mock).mockResolvedValue({
        success: false,
        error: 'Error de conexión',
      });

      // Act
      const result = await CartService.getCartItems();

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Error de conexión');
    });
  });
});

// ============================================
// PRUEBAS DEL VIEWMODEL DE CARRITO
// ============================================
describe('CartViewModel - Lógica de Carrito', () => {
  
  interface CartItem {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    restaurantId: string;
  }

  class MockCartViewModel {
    private cartItems: CartItem[] = [];

    setCartItems(items: CartItem[]) { this.cartItems = items; }
    getCartItems(): CartItem[] { return this.cartItems; }

    calculateSubtotal(): number {
      return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    formatPrice(price: number): string {
      return `$ ${price.toLocaleString('es-CO')}`;
    }

    updateQuantity(productId: string, delta: number): void {
      this.cartItems = this.cartItems.map(item => {
        if (item.id === productId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      });
    }

    removeItem(productId: string): void {
      this.cartItems = this.cartItems.filter(item => item.id !== productId);
    }

    getItemCount(): number {
      return this.cartItems.reduce((count, item) => count + item.quantity, 0);
    }
  }

  let viewModel: MockCartViewModel;

  beforeEach(() => {
    viewModel = new MockCartViewModel();
  });

  describe('Cálculo de subtotal', () => {
    
    it('debería calcular correctamente el subtotal con múltiples items', () => {
      // Arrange
      viewModel.setCartItems([
        { id: '1', name: 'Pizza', price: 25000, image: '', quantity: 2, restaurantId: 'r1' },
        { id: '2', name: 'Pasta', price: 22000, image: '', quantity: 1, restaurantId: 'r1' },
      ]);

      // Act
      const subtotal = viewModel.calculateSubtotal();

      // Assert: (25000 * 2) + (22000 * 1) = 72000
      expect(subtotal).toBe(72000);
    });

    it('debería retornar 0 para carrito vacío', () => {
      viewModel.setCartItems([]);
      expect(viewModel.calculateSubtotal()).toBe(0);
    });

    it('debería manejar cantidades altas', () => {
      viewModel.setCartItems([
        { id: '1', name: 'Pizza', price: 25000, image: '', quantity: 10, restaurantId: 'r1' },
      ]);
      expect(viewModel.calculateSubtotal()).toBe(250000);
    });
  });

  describe('Actualización de cantidad', () => {
    
    beforeEach(() => {
      viewModel.setCartItems([
        { id: '1', name: 'Pizza', price: 25000, image: '', quantity: 2, restaurantId: 'r1' },
      ]);
    });

    it('debería incrementar la cantidad correctamente', () => {
      viewModel.updateQuantity('1', 1);
      expect(viewModel.getCartItems()[0].quantity).toBe(3);
    });

    it('debería decrementar la cantidad correctamente', () => {
      viewModel.updateQuantity('1', -1);
      expect(viewModel.getCartItems()[0].quantity).toBe(1);
    });

    it('no debería permitir cantidad menor a 1', () => {
      viewModel.updateQuantity('1', -5);
      expect(viewModel.getCartItems()[0].quantity).toBe(1);
    });
  });

  describe('Eliminación de items', () => {
    
    it('debería eliminar un item del carrito', () => {
      viewModel.setCartItems([
        { id: '1', name: 'Pizza', price: 25000, image: '', quantity: 2, restaurantId: 'r1' },
        { id: '2', name: 'Pasta', price: 22000, image: '', quantity: 1, restaurantId: 'r1' },
      ]);

      viewModel.removeItem('1');

      expect(viewModel.getCartItems()).toHaveLength(1);
      expect(viewModel.getCartItems()[0].id).toBe('2');
    });

    it('debería manejar eliminación de item inexistente', () => {
      viewModel.setCartItems([
        { id: '1', name: 'Pizza', price: 25000, image: '', quantity: 2, restaurantId: 'r1' },
      ]);

      viewModel.removeItem('inexistente');

      expect(viewModel.getCartItems()).toHaveLength(1);
    });
  });

  describe('Conteo de items', () => {
    
    it('debería contar correctamente el total de items', () => {
      viewModel.setCartItems([
        { id: '1', name: 'Pizza', price: 25000, image: '', quantity: 2, restaurantId: 'r1' },
        { id: '2', name: 'Pasta', price: 22000, image: '', quantity: 3, restaurantId: 'r1' },
      ]);

      expect(viewModel.getItemCount()).toBe(5);
    });

    it('debería retornar 0 para carrito vacío', () => {
      viewModel.setCartItems([]);
      expect(viewModel.getItemCount()).toBe(0);
    });
  });

  describe('Formato de precio', () => {
    
    it('debería formatear precios correctamente en formato colombiano', () => {
      expect(viewModel.formatPrice(50000)).toMatch(/\$ 50[.,]000/);
      expect(viewModel.formatPrice(1500)).toMatch(/\$ 1[.,]500/);
      expect(viewModel.formatPrice(100)).toBe('$ 100');
    });
  });
});

// ============================================
// PRUEBAS DE INTEGRACIÓN CARRITO-CHECKOUT
// ============================================
describe('Integración Carrito-Checkout', () => {
  
  interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    restaurantId: string;
  }

  const calculateOrderSummary = (
    items: CartItem[],
    deliveryFee: number = 3000,
    tip: number = 0
  ) => {
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    return {
      subtotal,
      deliveryFee,
      tip,
      total: subtotal + deliveryFee + tip,
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
    };
  };

  it('debería calcular correctamente el resumen del pedido', () => {
    const cartItems: CartItem[] = [
      { id: '1', name: 'Pizza', price: 25000, quantity: 2, restaurantId: 'r1' },
      { id: '2', name: 'Pasta', price: 22000, quantity: 1, restaurantId: 'r1' },
    ];

    const summary = calculateOrderSummary(cartItems, 3000, 5000);

    expect(summary.subtotal).toBe(72000);
    expect(summary.deliveryFee).toBe(3000);
    expect(summary.tip).toBe(5000);
    expect(summary.total).toBe(80000);
    expect(summary.itemCount).toBe(3);
  });

  it('debería validar que todos los items son del mismo restaurante', () => {
    const validateSameRestaurant = (items: CartItem[]): boolean => {
      if (items.length === 0) return true;
      const firstRestaurant = items[0].restaurantId;
      return items.every(item => item.restaurantId === firstRestaurant);
    };

    const validItems: CartItem[] = [
      { id: '1', name: 'Pizza', price: 25000, quantity: 2, restaurantId: 'r1' },
      { id: '2', name: 'Pasta', price: 22000, quantity: 1, restaurantId: 'r1' },
    ];

    const invalidItems: CartItem[] = [
      { id: '1', name: 'Pizza', price: 25000, quantity: 2, restaurantId: 'r1' },
      { id: '2', name: 'Tacos', price: 18000, quantity: 1, restaurantId: 'r2' },
    ];

    expect(validateSameRestaurant(validItems)).toBe(true);
    expect(validateSameRestaurant(invalidItems)).toBe(false);
    expect(validateSameRestaurant([])).toBe(true);
  });
});
