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
  __name: "visit",
  setup(__props) {
    const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const form = common_vendor.ref({ visitType: "personal", visitDate: "", visitorCount: 1, visitPurpose: "" });
    const visits = common_vendor.ref([]);
    const submitting = common_vendor.ref(false);
    const statusMap = { 0: "待审核", 1: "已通过", 2: "已拒绝" };
    async function loadVisits() {
      try {
        visits.value = await api_request.get("/wx/service/visit/my") || [];
      } catch (e) {
      }
    }
    async function submit() {
      if (!form.value.visitDate)
        return common_vendor.index.showToast({ title: "请选择日期", icon: "none" });
      const count = parseInt(form.value.visitorCount) || 0;
      if (count <= 0)
        return common_vendor.index.showToast({ title: "请输入有效的到访人数", icon: "none" });
      form.value.visitorCount = count;
      submitting.value = true;
      try {
        await api_request.post("/wx/service/visit", form.value);
        common_vendor.index.showToast({ title: "预约已提交", icon: "success" });
        loadVisits();
      } catch (e) {
      }
      submitting.value = false;
    }
    common_vendor.onMounted(loadVisits);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "home",
          size: "56",
          color: "rgba(255,255,255,0.8)"
        }),
        b: form.value.visitType === "personal" ? 1 : "",
        c: common_vendor.o(($event) => form.value.visitType = "personal", "db"),
        d: form.value.visitType === "group" ? 1 : "",
        e: common_vendor.o(($event) => form.value.visitType = "group", "d4"),
        f: common_vendor.t(form.value.visitDate || "请选择日期"),
        g: form.value.visitDate,
        h: common_vendor.unref(today),
        i: common_vendor.o((e) => form.value.visitDate = e.detail.value, "87"),
        j: form.value.visitorCount,
        k: common_vendor.o(common_vendor.m(($event) => form.value.visitorCount = $event.detail.value, {
          number: true
        }), "b5"),
        l: form.value.visitPurpose,
        m: common_vendor.o(($event) => form.value.visitPurpose = $event.detail.value, "3d"),
        n: common_vendor.o(submit, "5c"),
        o: submitting.value,
        p: common_vendor.f(visits.value, (v, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(statusMap[v.status] || "待审核"),
            b: common_vendor.n("status-" + v.status),
            c: common_vendor.t(v.visitDate),
            d: common_vendor.t(v.visitType === "personal" ? "个人" : "团体"),
            e: common_vendor.t(v.visitorCount),
            f: v.visitPurpose
          }, v.visitPurpose ? {
            g: common_vendor.t(v.visitPurpose)
          } : {}, {
            h: v.id
          });
        }),
        q: visits.value.length === 0
      }, visits.value.length === 0 ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1ab0f1a3"]]);
wx.createPage(MiniProgramPage);
