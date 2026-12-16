import { Cart } from '../models/Cart.js';
import { Store } from './storage.js';

export const cartStore = new Store('bella-cafe:cart', Cart.fromJSON);
