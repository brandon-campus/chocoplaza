import { COMMISSION_RATE } from '../data/panelMock';

export const orderSubtotal = (o) => o.items.reduce((s, i) => s + i.price * i.qty, 0);
export const orderTotal = (o) => orderSubtotal(o) + o.deliveryFee;
export const orderCommission = (o) => Math.round(orderSubtotal(o) * COMMISSION_RATE);
