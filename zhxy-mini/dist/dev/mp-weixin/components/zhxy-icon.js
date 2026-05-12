"use strict";
const common_vendor = require("../common/vendor.js");
const utils_icons = require("../utils/icons.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "zhxy-icon",
  props: {
    // 图标类型: service / menu / square / find / donate / activity / action
    type: { type: String, default: "action" },
    // 图标键名
    name: { type: String, required: true },
    // 图标大小 (rpx)
    size: { type: [Number, String], default: 40 },
    // 覆盖颜色
    color: { type: String, default: "" }
  },
  setup(__props) {
    const props = __props;
    const iconMap = {
      service: utils_icons.serviceIcons,
      menu: utils_icons.userMenuIcons,
      square: utils_icons.squareCategoryIcons,
      find: utils_icons.findIcons,
      donate: utils_icons.donateIcons,
      activity: utils_icons.activityStatusIcons,
      action: utils_icons.actionIcons
    };
    const iconConfig = common_vendor.computed(() => {
      const map = iconMap[props.type] || utils_icons.actionIcons;
      const icon = map[props.name];
      if (!icon)
        return null;
      if (typeof icon === "string")
        return { name: icon };
      return icon;
    });
    const bgColor = common_vendor.computed(() => {
      var _a;
      return ((_a = iconConfig.value) == null ? void 0 : _a.bg) || "";
    });
    const wrapStyle = common_vendor.computed(() => {
      if (!bgColor.value)
        return {};
      const s = parseFloat(props.size) || 40;
      const pad = s * 0.35;
      return {
        backgroundColor: bgColor.value,
        width: `${s + pad * 2}rpx`,
        height: `${s + pad * 2}rpx`,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center"
      };
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: iconConfig.value
      }, iconConfig.value ? {
        b: common_vendor.p({
          name: iconConfig.value.name,
          size: __props.size,
          color: __props.color || iconConfig.value.color
        }),
        c: bgColor.value ? 1 : "",
        d: common_vendor.s(wrapStyle.value)
      } : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-abe7dc09"]]);
wx.createComponent(Component);
