"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "archive",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const archive = common_vendor.ref(null);
    const loading = common_vendor.ref(false);
    common_vendor.onMounted(async () => {
      if (!userStore.token)
        return;
      loading.value = true;
      try {
        const data = await api_request.get("/wx/user/archive");
        archive.value = data;
      } catch (e) {
      }
      loading.value = false;
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: archive.value
      }, archive.value ? {
        b: common_vendor.t(archive.value.realName || "-"),
        c: common_vendor.t(archive.value.studentNo || "-"),
        d: common_vendor.t(archive.value.gender === 1 ? "男" : archive.value.gender === 2 ? "女" : "-"),
        e: common_vendor.t(archive.value.college || "-"),
        f: common_vendor.t(archive.value.major || "-"),
        g: common_vendor.t(archive.value.className || "-"),
        h: common_vendor.t(archive.value.enrollmentYear || "-"),
        i: common_vendor.t(archive.value.graduationYear || "-")
      } : !loading.value ? {} : {}, {
        j: !loading.value,
        k: loading.value
      }, loading.value ? {
        l: common_vendor.p({
          name: "reload",
          size: "40",
          color: "#ccc"
        })
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-fae36942"]]);
wx.createPage(MiniProgramPage);
