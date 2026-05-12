"use strict";
const common_vendor = require("../../common/vendor.js");
const store_cart = require("../../store/cart.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "cart",
  setup(__props) {
    const cartStore = store_cart.useCartStore();
    const checkingOut = common_vendor.ref(false);
    common_vendor.onMounted(() => {
      cartStore.load();
    });
    async function handleCheckout() {
      checkingOut.value = true;
      try {
        await cartStore.checkout();
      } catch (e) {
      }
      checkingOut.value = false;
    }
    function goShop() {
      common_vendor.index.navigateTo({ url: "/subpages/service/shop" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: !common_vendor.unref(cartStore).isEmpty
      }, !common_vendor.unref(cartStore).isEmpty ? {
        b: common_vendor.f(common_vendor.unref(cartStore).items, (item, k0, i0) => {
          return {
            a: item.image_url || "/static/images/default-enterprise.png",
            b: common_vendor.t(item.product_name),
            c: common_vendor.t(item.price),
            d: common_vendor.o(($event) => common_vendor.unref(cartStore).updateQuantity(item.id, item.quantity - 1), item.id),
            e: common_vendor.t(item.quantity),
            f: common_vendor.o(($event) => common_vendor.unref(cartStore).updateQuantity(item.id, item.quantity + 1), item.id),
            g: item.id
          };
        }),
        c: common_vendor.t(common_vendor.unref(cartStore).totalAmount.toFixed(2)),
        d: common_vendor.unref(cartStore).receiverName,
        e: common_vendor.o(($event) => common_vendor.unref(cartStore).receiverName = $event.detail.value, "98"),
        f: common_vendor.unref(cartStore).receiverPhone,
        g: common_vendor.o(($event) => common_vendor.unref(cartStore).receiverPhone = $event.detail.value, "d1"),
        h: common_vendor.unref(cartStore).receiverAddress,
        i: common_vendor.o(($event) => common_vendor.unref(cartStore).receiverAddress = $event.detail.value, "14"),
        j: common_vendor.o(handleCheckout, "20"),
        k: checkingOut.value
      } : {
        l: common_vendor.p({
          name: "cart",
          size: "80",
          color: "#CCCCCC"
        }),
        m: common_vendor.o(goShop, "6e")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d11d2a6b"]]);
wx.createPage(MiniProgramPage);
