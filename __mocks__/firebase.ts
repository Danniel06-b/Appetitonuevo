// __mocks__/firebase.ts
// Mock de Firebase para pruebas

export const auth = {
  currentUser: {
    uid: 'test-user-123',
    email: 'test@example.com',
  },
};

export const loginUser = jest.fn();
export const registerUser = jest.fn();
export const resetPassword = jest.fn();
export const getAllRestaurants = jest.fn();
export const getRestaurantInfo = jest.fn();
export const getUserData = jest.fn();
export const createReservation = jest.fn();
export const getAllReservations = jest.fn();
export const createOrder = jest.fn();
export const getAllOrders = jest.fn();
export const getAvailableProducts = jest.fn();
export const getCartItems = jest.fn();
export const addToCart = jest.fn();
export const clearCart = jest.fn();
export const updateCartItemQuantity = jest.fn();
export const removeFromCart = jest.fn();
export const getProducts = jest.fn();
export const getPromotions = jest.fn();
export const getActivePromotions = jest.fn();
export const createPromotion = jest.fn();
export const updatePromotion = jest.fn();
export const deletePromotion = jest.fn();
export const getProductPromotions = jest.fn();
export const updateRestaurantInfo = jest.fn();
