"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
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
  __name: "album",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(() => {
      loadAlbums();
    });
    async function loadAlbums() {
      try {
        const res = await api_request.get("/wx/social/albums", { page: 1, size: 50 });
        list.value = res.records || [];
      } catch (e) {
      }
    }
    function getCoverUrl(url) {
      if (!url)
        return "/static/images/default-banner.png";
      if (url.startsWith("http"))
        return url;
      if (url.startsWith("/uploads/")) {
        return api_request.BASE_URL.replace("/api", "") + url;
      }
      return url;
    }
    function goDetail(item) {
      if (item && item.id) {
        common_vendor.index.navigateTo({ url: `/subpages/service/album-detail?id=${item.id}` });
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: list.value.length
      }, list.value.length ? {
        b: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: getCoverUrl(item.coverImg),
            b: common_vendor.t(item.albumName || "校友相册"),
            c: "2a272557-0-" + i0,
            d: common_vendor.t(item.photoCount || 0),
            e: item.id,
            f: common_vendor.o(($event) => goDetail(item), item.id)
          };
        }),
        c: common_vendor.p({
          name: "camera-fill",
          size: "24",
          color: "#999"
        })
      } : {
        d: common_assets._imports_0$2
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-2a272557"]]);
wx.createPage(MiniProgramPage);
