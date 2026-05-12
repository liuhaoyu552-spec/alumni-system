"use strict";
const common_vendor = require("../common/vendor.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  const _easycom_u_button2 = common_vendor.resolveComponent("u-button");
  (_easycom_u_icon2 + _easycom_u_button2)();
}
const _easycom_u_icon = () => "../node-modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_u_button = () => "../node-modules/uview-plus/components/u-button/u-button.js";
if (!Math) {
  (_easycom_u_icon + _easycom_u_button)();
}
const _sfc_main = {
  __name: "zhxy-empty-state",
  props: {
    icon: { type: String, default: "empty-search" },
    description: { type: String, default: "暂无数据" },
    buttonText: { type: String, default: "" }
  },
  emits: ["action"],
  setup(__props) {
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: __props.icon,
          size: "120",
          color: "#CCCCCC"
        }),
        b: common_vendor.t(__props.description),
        c: __props.buttonText
      }, __props.buttonText ? {
        d: common_vendor.o(($event) => _ctx.$emit("action"), "99"),
        e: common_vendor.p({
          type: "primary",
          size: "small",
          text: __props.buttonText
        })
      } : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-93a856df"]]);
wx.createComponent(Component);
