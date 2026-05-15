"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_u_loading_icon2 = common_vendor.resolveComponent("u-loading-icon");
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  (_easycom_u_loading_icon2 + _easycom_u_icon2)();
}
const _easycom_u_loading_icon = () => "../../node-modules/uview-plus/components/u-loading-icon/u-loading-icon.js";
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  (_easycom_u_loading_icon + _easycom_u_icon)();
}
const _sfc_main = {
  __name: "webview",
  setup(__props) {
    var _a, _b;
    const url = common_vendor.ref("");
    const loading = common_vendor.ref(true);
    const loadError = common_vendor.ref(false);
    const pages = getCurrentPages();
    const rawUrl = (_b = (_a = pages[pages.length - 1]) == null ? void 0 : _a.options) == null ? void 0 : _b.url;
    if (rawUrl) {
      url.value = decodeURIComponent(rawUrl);
    } else {
      loading.value = false;
    }
    function onWebViewLoad() {
      loading.value = false;
      loadError.value = false;
    }
    function onWebViewError() {
      loading.value = false;
      loadError.value = true;
    }
    function reload() {
      loading.value = true;
      loadError.value = false;
      const currentUrl = url.value;
      url.value = "";
      setTimeout(() => {
        url.value = currentUrl;
      }, 50);
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: loading.value
      }, loading.value ? {
        b: common_vendor.p({
          mode: "circle",
          size: "48",
          color: "#1677FF"
        })
      } : {}, {
        c: loadError.value
      }, loadError.value ? {
        d: common_vendor.p({
          name: "wifi-off",
          size: "80",
          color: "#CCC"
        }),
        e: common_vendor.o(reload, "3d")
      } : {}, {
        f: !url.value && !loading.value
      }, !url.value && !loading.value ? {
        g: common_vendor.p({
          name: "file-text",
          size: "80",
          color: "#CCC"
        })
      } : {}, {
        h: url.value && !loadError.value
      }, url.value && !loadError.value ? {
        i: url.value,
        j: common_vendor.o(onWebViewLoad, "35"),
        k: common_vendor.o(onWebViewError, "9d")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-ebc493f5"]]);
wx.createPage(MiniProgramPage);
