"use strict";
const common_vendor = require("../common/vendor.js");
if (!Array) {
  const _easycom_u_loading_icon2 = common_vendor.resolveComponent("u-loading-icon");
  _easycom_u_loading_icon2();
}
const _easycom_u_loading_icon = () => "../node-modules/uview-plus/components/u-loading-icon/u-loading-icon.js";
if (!Math) {
  _easycom_u_loading_icon();
}
const _sfc_main = {
  __name: "zhxy-loading",
  props: {
    type: { type: String, default: "spinner" },
    // spinner | skeleton
    mode: { type: String, default: "flower" },
    // uview loading mode
    size: { type: [Number, String], default: 36 },
    text: { type: String, default: "加载中..." },
    count: { type: Number, default: 3 },
    avatar: { type: Boolean, default: false }
  },
  setup(__props) {
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: __props.type === "skeleton"
      }, __props.type === "skeleton" ? {
        b: common_vendor.f(__props.count, (i, k0, i0) => {
          return common_vendor.e(__props.avatar ? {} : {}, {
            a: i
          });
        }),
        c: __props.avatar
      } : common_vendor.e({
        d: common_vendor.p({
          mode: __props.mode,
          size: __props.size
        }),
        e: __props.text
      }, __props.text ? {
        f: common_vendor.t(__props.text)
      } : {}));
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d5279e34"]]);
wx.createComponent(Component);
