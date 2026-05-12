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
  __name: "magazine",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/service/magazines", { page: 1, size: 20 });
        list.value = res.records || [];
      } catch (e) {
      }
    });
    function viewDetail(item) {
      common_vendor.index.navigateTo({ url: `/subpages/service/magazine?id=${item.id}` });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return common_vendor.e({
            a: item.cover_img
          }, item.cover_img ? {
            b: item.cover_img
          } : {}, {
            c: common_vendor.t(item.title),
            d: "dca16dee-0-" + i0,
            e: common_vendor.t(item.publish_date),
            f: item.description
          }, item.description ? {
            g: common_vendor.t(item.description)
          } : {}, {
            h: item.id,
            i: common_vendor.o(($event) => viewDetail(item), item.id)
          });
        }),
        b: common_vendor.p({
          name: "calendar",
          size: "22",
          color: "#999"
        }),
        c: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-dca16dee"]]);
wx.createPage(MiniProgramPage);
