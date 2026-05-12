"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "points",
  setup(__props) {
    const totalPoints = common_vendor.ref(0);
    const records = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const pts = await api_request.get("/wx/points/my");
        if (pts) {
          totalPoints.value = pts.totalPoints || 0;
        }
        const res = await api_request.get("/wx/points/records", { page: 1, size: 50 });
        if (res) {
          records.value = res.records || [];
        }
      } catch (e) {
        console.error("Failed to load points:", e);
        common_vendor.index.showToast({ title: "加载失败，请重试", icon: "none" });
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(totalPoints.value),
        b: common_vendor.f(records.value, (r, k0, i0) => {
          return {
            a: common_vendor.t(r.actionName || r.ruleName),
            b: common_vendor.t(r.createTime),
            c: common_vendor.t(r.points > 0 ? "+" : ""),
            d: common_vendor.t(r.points),
            e: common_vendor.n(r.points > 0 ? "positive" : "negative"),
            f: r.id
          };
        }),
        c: !records.value.length
      }, !records.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f3399ded"]]);
wx.createPage(MiniProgramPage);
