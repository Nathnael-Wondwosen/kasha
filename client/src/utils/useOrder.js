import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/** The order form has two categories; every catalogue category except industrial is agricultural. */
export const orderLink = (product) =>
  product?.name
    ? `/order?product=${encodeURIComponent(product.name)}&category=${product.category === 'industrial' ? 'industrial' : 'agricultural'}`
    : '/order';

export function useOrder() {
  const navigate = useNavigate();
  return useCallback((product) => navigate(orderLink(product)), [navigate]);
}
