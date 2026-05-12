"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "activities",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/social/activities/my", { page: 1, size: 50 });
        if (res)
          list.value = res.records || [];
      } catch (e) {
      }
    });
    function viewDetail(item) {
      common_vendor.index.navigateTo({ url: `/subpages/activity/detail?id=${item.id}` });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: item.cover || "/static/images/default-avatar.png",
            b: common_vendor.t(item.title || item.activityName),
            c: common_vendor.t(item.startTime),
            d: item.id,
            e: common_vendor.o(($event) => viewDetail(item), item.id)
          };
        }),
        b: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-c84ea599"]]);
wx.createPage(MiniProgramPage);
