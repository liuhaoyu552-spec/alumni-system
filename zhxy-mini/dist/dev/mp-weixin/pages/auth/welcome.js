"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "welcome",
  setup(__props) {
    function goLogin() {
      common_vendor.index.redirectTo({ url: "/pages/auth/login" });
    }
    function goRegister() {
      common_vendor.index.redirectTo({ url: "/pages/auth/register" });
    }
    return (_ctx, _cache) => {
      return {
        a: common_assets._imports_0,
        b: common_vendor.p({
          name: "account",
          size: "40",
          color: "#fff"
        }),
        c: common_vendor.o(goLogin, "ba"),
        d: common_vendor.p({
          name: "plus-circle",
          size: "40",
          color: "#1677FF"
        }),
        e: common_vendor.o(goRegister, "97")
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1c4424d0"]]);
wx.createPage(MiniProgramPage);
