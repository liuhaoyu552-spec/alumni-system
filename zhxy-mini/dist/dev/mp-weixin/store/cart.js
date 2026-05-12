"use strict";
const common_vendor = require("../common/vendor.js");
const api_request = require("../api/request.js");
const useCartStore = common_vendor.defineStore("cart", {
  state: () => ({
    items: [],
    receiverName: "",
    receiverPhone: "",
    receiverAddress: ""
  }),
  getters: {
    totalCount: (state) => state.items.reduce((sum, i) => sum + i.quantity, 0),
    totalAmount: (state) => state.items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0),
    isEmpty: (state) => state.items.length === 0
  },
  actions: {
    init() {
      this.load();
    },
    load() {
      try {
        const saved = common_vendor.index.getStorageSync("cart_items");
        if (saved && Array.isArray(saved))
          this.items = saved;
      } catch (e) {
      }
    },
    save() {
      common_vendor.index.setStorageSync("cart_items", this.items);
    },
    add(product, quantity = 1) {
      const exist = this.items.find((i) => i.id === product.id);
      if (exist) {
        const newQty = exist.quantity + quantity;
        exist.quantity = Math.min(newQty, product.stock || 99);
      } else {
        this.items.push({
          id: product.id,
          product_name: product.product_name,
          image_url: product.image_url,
          price: product.price,
          stock: product.stock,
          quantity: Math.min(quantity, product.stock || 99)
        });
      }
      this.save();
    },
    remove(productId) {
      this.items = this.items.filter((i) => i.id !== productId);
      this.save();
    },
    updateQuantity(productId, quantity) {
      const item = this.items.find((i) => i.id === productId);
      if (item) {
        item.quantity = Math.max(1, Math.min(quantity, item.stock || 99));
        this.save();
      }
    },
    clear() {
      this.items = [];
      common_vendor.index.removeStorageSync("cart_items");
    },
    async checkout() {
      if (!this.receiverName || !this.receiverPhone) {
        common_vendor.index.showToast({ title: "请填写收货信息", icon: "none" });
        return null;
      }
      if (this.items.length === 0) {
        common_vendor.index.showToast({ title: "购物车为空", icon: "none" });
        return null;
      }
      try {
        await api_request.post("/wx/service/shop/order/batch", {
          items: this.items.map((item) => ({
            productId: item.id,
            quantity: item.quantity
          })),
          receiverName: this.receiverName,
          receiverPhone: this.receiverPhone,
          receiverAddress: this.receiverAddress
        });
        this.clear();
        common_vendor.index.showToast({ title: "下单成功", icon: "success" });
        return true;
      } catch (e) {
        common_vendor.index.showToast({ title: "下单失败，请重试", icon: "none" });
        return false;
      }
    }
  }
});
exports.useCartStore = useCartStore;
