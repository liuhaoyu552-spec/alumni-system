"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
const _sfc_main = {
  __name: "detail",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const activity = common_vendor.ref({});
    const signupCount = common_vendor.ref(0);
    const signingUp = common_vendor.ref(false);
    common_vendor.onMounted(() => {
      var _a, _b, _c;
      const query = getCurrentPages();
      const page = query[query.length - 1];
      const id = ((_b = (_a = page.$page) == null ? void 0 : _a.options) == null ? void 0 : _b.id) || ((_c = page.options) == null ? void 0 : _c.id);
      if (id)
        loadDetail(id);
    });
    async function loadDetail(id) {
      try {
        const res = await api_request.get(`/wx/social/activities/${id}`);
        if (res) {
          activity.value = res.activity || {};
          signupCount.value = res.signupCount || 0;
        }
      } catch (e) {
        console.error("Failed to load activity:", e);
        common_vendor.index.showToast({ title: "加载失败，请重试", icon: "none" });
      }
    }
    async function doSignup() {
      if (!userStore.token) {
        return common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      }
      if (activity.value.maxParticipants && signupCount.value >= activity.value.maxParticipants) {
        return common_vendor.index.showToast({ title: "名额已满", icon: "none" });
      }
      signingUp.value = true;
      try {
        await api_request.post(`/wx/social/activities/${activity.value.id}/signup`, {});
        common_vendor.index.showToast({ title: "报名成功", icon: "success" });
        signupCount.value++;
      } catch (e) {
        common_vendor.index.showToast({ title: "报名失败，请重试", icon: "none" });
      }
      signingUp.value = false;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: activity.value.cover || activity.value.posterUrl
      }, activity.value.cover || activity.value.posterUrl ? {
        b: activity.value.cover || activity.value.posterUrl
      } : {}, {
        c: common_vendor.t(activity.value.title),
        d: common_vendor.t(activity.value.startTime),
        e: activity.value.endTime
      }, activity.value.endTime ? {
        f: common_vendor.t(activity.value.endTime)
      } : {}, {
        g: common_vendor.t(activity.value.address || "待定"),
        h: common_vendor.t(activity.value.activityType || "其他"),
        i: common_vendor.t(signupCount.value),
        j: common_vendor.t(activity.value.maxParticipants || "不限"),
        k: activity.value.description
      }, activity.value.description ? {
        l: common_vendor.t(activity.value.description)
      } : {}, {
        m: activity.value.status === 0 || activity.value.status === 1
      }, activity.value.status === 0 || activity.value.status === 1 ? {
        n: common_vendor.o(doSignup, "fe"),
        o: signingUp.value
      } : activity.value.status === 2 ? {} : {}, {
        p: activity.value.status === 2
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-915b7ebf"]]);
wx.createPage(MiniProgramPage);
