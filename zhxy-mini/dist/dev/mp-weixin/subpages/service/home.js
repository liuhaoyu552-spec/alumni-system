"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "home",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        list.value = await api_request.get("/wx/service/homes") || [];
      } catch (e) {
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return common_vendor.e({
            a: item.cover_image
          }, item.cover_image ? {
            b: item.cover_image
          } : {}, {
            c: common_vendor.t(item.home_name),
            d: "b94ab956-0-" + i0,
            e: common_vendor.t(item.address || "-"),
            f: item.phone
          }, item.phone ? {
            g: "b94ab956-1-" + i0,
            h: common_vendor.p({
              name: "phone",
              size: "22",
              color: "#999"
            }),
            i: common_vendor.t(item.phone)
          } : {}, {
            j: item.description
          }, item.description ? {
            k: common_vendor.t(item.description)
          } : {}, {
            l: item.id
          });
        }),
        b: common_vendor.p({
          name: "map",
          size: "22",
          color: "#999"
        }),
        c: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-b94ab956"]]);
wx.createPage(MiniProgramPage);
