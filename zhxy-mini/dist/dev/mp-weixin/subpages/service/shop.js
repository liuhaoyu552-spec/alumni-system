"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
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
  __name: "shop",
  setup(__props) {
    const cartStore = store_cart.useCartStore();
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    common_vendor.onMounted(async () => {
      cartStore.load();
      loading.value = true;
      try {
        const res = await api_request.get("/wx/service/shop/products", { page: 1, size: 50 });
        list.value = res || [];
      } catch (e) {
      }
      loading.value = false;
    });
    function addToCart(item) {
      cartStore.add(item);
      common_vendor.index.showToast({ title: "已加入购物车", icon: "success" });
    }
    function goCart() {
      common_vendor.index.navigateTo({ url: "/subpages/service/cart" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "cart",
          size: "40",
          color: "#1677FF"
        }),
        b: common_vendor.unref(cartStore).totalCount
      }, common_vendor.unref(cartStore).totalCount ? {
        c: common_vendor.t(common_vendor.unref(cartStore).totalCount)
      } : {}, {
        d: common_vendor.o(goCart, "c9"),
        e: !list.value.length && !loading.value
      }, !list.value.length && !loading.value ? {} : {}, {
        f: common_vendor.f(list.value, (item, k0, i0) => {
          return common_vendor.e({
            a: item.image_url || "/static/images/default-enterprise.png",
            b: common_vendor.t(item.product_name),
            c: item.description
          }, item.description ? {
            d: common_vendor.t(item.description)
          } : {}, {
            e: common_vendor.t(item.price),
            f: common_vendor.t(item.stock || 0),
            g: "7ddddff9-1-" + i0,
            h: common_vendor.o(($event) => addToCart(item), item.id),
            i: item.id
          });
        }),
        g: common_vendor.p({
          name: "cart",
          size: "28",
          color: "#fff"
        }),
        h: loading.value
      }, loading.value ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-7ddddff9"]]);
wx.createPage(MiniProgramPage);
