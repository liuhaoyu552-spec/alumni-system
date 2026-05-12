"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "orgs",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/social/orgs", { page: 1, size: 50 });
        list.value = res.records || [];
      } catch (e) {
      }
    });
    function viewDetail(item) {
      common_vendor.index.navigateTo({ url: `/pages/find/org-detail?id=${item.orgId || item.id}` });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: item.logo || "/static/images/default-avatar.png",
            b: common_vendor.t(item.orgName),
            c: common_vendor.t(item.orgType),
            d: common_vendor.t(item.region),
            e: item.id,
            f: common_vendor.o(($event) => viewDetail(item), item.id)
          };
        }),
        b: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-6ef4b073"]]);
wx.createPage(MiniProgramPage);
