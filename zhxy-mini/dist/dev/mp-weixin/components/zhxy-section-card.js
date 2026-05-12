"use strict";
const common_vendor = require("../common/vendor.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "zhxy-section-card",
  props: {
    title: { type: String, default: "" },
    moreUrl: { type: String, default: "" },
    showBar: { type: Boolean, default: true }
  },
  setup(__props) {
    const props = __props;
    const goMore = () => {
      if (props.moreUrl) {
        common_vendor.index.navigateTo({ url: props.moreUrl });
      }
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: __props.title
      }, __props.title ? common_vendor.e({
        b: __props.showBar
      }, __props.showBar ? {} : {}, {
        c: common_vendor.t(__props.title),
        d: __props.moreUrl
      }, __props.moreUrl ? {
        e: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        f: common_vendor.o(goMore, "f5")
      } : {}) : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-035b8cd7"]]);
wx.createComponent(Component);
