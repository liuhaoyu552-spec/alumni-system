"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "album",
  setup(__props) {
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/wx/social/albums", { page: 1, size: 50 });
        list.value = res.records || [];
      } catch (e) {
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: item.cover || item.coverImage,
            b: common_vendor.t(item.albumName || item.title),
            c: common_vendor.t(item.photoCount || 0),
            d: item.id
          };
        }),
        b: !list.value.length
      }, !list.value.length ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-2a272557"]]);
wx.createPage(MiniProgramPage);
