"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "lottery",
  setup(__props) {
    const activity = common_vendor.ref({ hasActivity: false });
    const drawing = common_vendor.ref(false);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/service/lottery/current");
        if (res)
          activity.value = res;
      } catch (e) {
      }
    });
    async function doDraw() {
      var _a;
      drawing.value = true;
      try {
        const res = await api_request.post("/wx/service/lottery/draw", { activityId: activity.value.id });
        if (res.won) {
          common_vendor.index.showModal({
            title: "恭喜中奖！",
            content: `获得 ${((_a = res.prize) == null ? void 0 : _a.prize_name) || "奖品"}，验证码：${res.verifyCode}`,
            showCancel: false
          });
        } else {
          common_vendor.index.showToast({ title: res.message || "未中奖", icon: "none" });
        }
      } catch (e) {
      }
      drawing.value = false;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: activity.value.hasActivity
      }, activity.value.hasActivity ? {
        b: common_vendor.t(activity.value.activity_name),
        c: common_vendor.t(activity.value.start_time),
        d: common_vendor.t(activity.value.end_time),
        e: common_vendor.f(activity.value.prizes, (p, k0, i0) => {
          return {
            a: common_vendor.t(p.prize_name),
            b: common_vendor.t(p.remain_count),
            c: p.id
          };
        }),
        f: common_vendor.o(doDraw, "4d"),
        g: drawing.value
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-380df0e2"]]);
wx.createPage(MiniProgramPage);
