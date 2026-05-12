"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "coupons",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        list.value = await api_request.get("/wx/service/my-coupons") || [];
      } catch (e) {
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(item.amount || 0),
            b: common_vendor.t(item.minAmount || 0),
            c: common_vendor.t(item.couponName),
            d: common_vendor.t(item.expireTime),
            e: item.id
          };
        }),
        b: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-97bac2d8"]]);
wx.createPage(MiniProgramPage);
