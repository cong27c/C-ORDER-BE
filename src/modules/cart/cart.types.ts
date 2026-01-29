export interface CartItemInput {
  productVariantId: string;
  quantity: number;
}

export interface CartResponse {
  id: string;
  items: {
    productVariantId: string;
    quantity: number;
    price: number;
    salePrice?: number | null;
    stock: number;
    productName: string;
    sku: string;
  }[];
}
