"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "project",
  setup(__props) {
    const project = common_vendor.ref(null);
    const amount = common_vendor.ref(100);
    const customAmount = common_vendor.ref("");
    const anonymous = common_vendor.ref(false);
    const message = common_vendor.ref("");
    const submitting = common_vendor.ref(false);
    const amounts = [10, 50, 100, 200, 500, 1e3, 5e3];
    const finalAmount = common_vendor.computed(() => {
      if (amount.value === 0 && customAmount.value)
        return customAmount.value;
      return amount.value;
    });
    async function loadProject() {
      var _a, _b, _c;
      try {
        const pages = getCurrentPages();
        const id = ((_a = pages[pages.length - 1].options) == null ? void 0 : _a.id) || ((_c = (_b = pages[pages.length - 1].$page) == null ? void 0 : _b.options) == null ? void 0 : _c.id);
        if (!id)
          return;
        const res = await api_request.get(`/donate/wx/project/${id}`);
        project.value = res.project;
      } catch (e) {
      }
    }
    async function doDonate() {
      var _a;
      if (submitting.value)
        return;
      if (!finalAmount.value || parseFloat(finalAmount.value) <= 0) {
        return common_vendor.index.showToast({ title: "请输入捐赠金额", icon: "none" });
      }
      submitting.value = true;
      try {
        const pages = getCurrentPages();
        const id = (_a = pages[pages.length - 1].options) == null ? void 0 : _a.id;
        await api_request.post("/donate/wx/donate", {
          projectId: id,
          amount: finalAmount.value,
          anonymous: anonymous.value,
          message: message.value
        });
        common_vendor.index.showToast({ title: "捐赠成功，感谢您的爱心！", icon: "success" });
        setTimeout(() => common_vendor.index.navigateBack(), 1500);
      } catch (e) {
      }
      submitting.value = false;
    }
    common_vendor.onMounted(loadProject);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: project.value
      }, project.value ? {
        b: project.value.posterUrl || "/static/images/default-banner.png"
      } : {}, {
        c: project.value
      }, project.value ? common_vendor.e({
        d: common_vendor.t(project.value.projectName),
        e: common_vendor.t(project.value.raisedAmount || 0),
        f: common_vendor.t(project.value.donateCount || 0),
        g: project.value.description
      }, project.value.description ? {
        h: common_vendor.t(project.value.description)
      } : {}, {
        i: project.value.detail
      }, project.value.detail ? {
        j: common_vendor.t(project.value.detail)
      } : {}, {
        k: common_vendor.f(amounts, (a, k0, i0) => {
          return {
            a: common_vendor.t(a),
            b: a,
            c: amount.value === a ? 1 : "",
            d: common_vendor.o(($event) => amount.value = a, a)
          };
        }),
        l: common_vendor.o(($event) => amount.value = 0, "2c"),
        m: customAmount.value,
        n: common_vendor.o(($event) => customAmount.value = $event.detail.value, "25"),
        o: ["微信支付"],
        p: anonymous.value,
        q: common_vendor.o(($event) => anonymous.value = $event.detail.value, "75"),
        r: message.value,
        s: common_vendor.o(($event) => message.value = $event.detail.value, "10"),
        t: common_vendor.t(finalAmount.value),
        v: common_vendor.o(doDonate, "2b"),
        w: submitting.value
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-fdb72aac"]]);
wx.createPage(MiniProgramPage);
