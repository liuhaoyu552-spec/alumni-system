"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const defaultBanners = [
      "/static/images/campus-1.png",
      "/static/images/campus-2.png",
      "/static/images/campus-3.png"
    ];
    const bannerList = common_vendor.ref([...defaultBanners]);
    const services = common_vendor.ref([
      // ===== 第一行 =====
      {
        key: "alumni-intro",
        name: "校友会介绍",
        icon: "star-fill",
        size: 42,
        color: "#1677FF",
        path: "/subpages/service/home"
      },
      {
        key: "card-rights",
        name: "校友卡权益",
        icon: "file-text-fill",
        size: 42,
        color: "#1677FF",
        path: "/pages/alumni-card/index"
      },
      {
        key: "org",
        name: "校友组织",
        icon: "grid-fill",
        size: 42,
        color: "#1677FF",
        path: "/pages/find/organization"
      },
      {
        key: "album",
        name: "校友相册",
        icon: "camera-fill",
        size: 42,
        color: "#1677FF",
        path: "/subpages/service/album"
      },
      // ===== 第二行 =====
      {
        key: "enterprise",
        name: "校友企业",
        icon: "bag-fill",
        size: 42,
        color: "#1677FF",
        path: "/pages/find/enterprise"
      },
      {
        key: "campus-view",
        name: "校园风光",
        icon: "photo-fill",
        size: 42,
        color: "#1677FF",
        path: "/subpages/service/album"
      },
      {
        key: "fund",
        name: "基金网",
        icon: "reload",
        size: 42,
        color: "#1677FF",
        path: "/pages/donate/index"
      },
      {
        key: "alumni-web",
        name: "校友网",
        icon: "server-fill",
        size: 42,
        color: "#1677FF",
        path: "/subpages/service/home"
      },
      // ===== 第三行 =====
      {
        key: "find-alumni",
        name: "找校友",
        icon: "account-fill",
        size: 42,
        color: "#1677FF"
      },
      {
        key: "shop",
        name: "印象商丘",
        icon: "bookmark-fill",
        size: 42,
        color: "#1677FF",
        path: "/subpages/service/shop"
      },
      {
        key: "activity-hall",
        name: "活动大厅",
        icon: "heart-fill",
        size: 42,
        color: "#1677FF",
        path: "/pages/activity/index"
      },
      {
        key: "donate-invoice",
        name: "捐赠发票申请",
        icon: "red-packet-fill",
        size: 42,
        color: "#1677FF",
        path: "/pages/donate/index"
      }
    ]);
    function handleNav(item) {
      if (item.key === "find-alumni") {
        common_vendor.index.switchTab({ url: "/pages/find/alumni" });
      } else if (item.key === "org") {
        common_vendor.index.switchTab({ url: "/pages/find/organization" });
      } else if (item.path) {
        common_vendor.index.navigateTo({ url: item.path });
      } else {
        common_vendor.index.showToast({ title: "功能开发中", icon: "none" });
      }
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.f(bannerList.value, (item, idx, i0) => {
          return {
            a: item,
            b: idx
          };
        }),
        b: common_vendor.f(services.value, (item, k0, i0) => {
          return {
            a: "1070971e-0-" + i0,
            b: common_vendor.p({
              name: item.icon,
              size: item.size || 44,
              color: item.color
            }),
            c: common_vendor.t(item.name),
            d: item.key,
            e: common_vendor.o(($event) => handleNav(item), item.key)
          };
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1070971e"]]);
wx.createPage(MiniProgramPage);
