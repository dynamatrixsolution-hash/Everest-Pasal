// ==============================================================================
// EVEREST PASAL - MOBILE APPLICATION REST ROUTES (v1)
// Clean, versioned REST endpoints optimized for iOS/Android apps
// ==============================================================================

import { Router } from 'express';
import {
  getMobileHomeHandler,
  getMobileCatalogHandler,
  getMobileProductDetailHandler,
  getMobileCartHandler,
  addToMobileCartHandler,
  mobileCheckoutHandler,
  getMobileOrdersHandler,
  trackMobileOrderHandler,
} from './mobile.controller.js';

const router = Router();

// Storefront & Discovery
router.get('/home', getMobileHomeHandler);
router.get('/catalog', getMobileCatalogHandler);
router.get('/product/:id', getMobileProductDetailHandler);

// Cart & Checkout
router.get('/cart', getMobileCartHandler);
router.post('/cart', addToMobileCartHandler);
router.post('/cart/items', addToMobileCartHandler);
router.post('/checkout', mobileCheckoutHandler);

// Orders & Live Tracking
router.get('/orders', getMobileOrdersHandler);
router.get('/order/:id/track', trackMobileOrderHandler);
router.get('/orders/:id/track', trackMobileOrderHandler);

export default router;
