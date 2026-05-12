"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "classes",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/social/classes/my", { page: 1, size: 50 });
        if (res)
          list.value = res.records || [];
      } catch (e) {
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(item.className),
            b: common_vendor.t(item.college),
            c: common_vendor.t(item.enrollmentYear),
            d: common_vendor.t(item.memberCount || 0),
            e: item.id
          };
        }),
        b: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-afbd3d47"]]);
wx.createPage(MiniProgramPage);
