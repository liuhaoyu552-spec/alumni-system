"use strict";
const common_vendor = require("../../common/vendor.js");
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
  __name: "posts",
  setup(__props) {
    const list = common_vendor.ref([]);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    async function fetchPosts() {
      try {
        const res = await api_request.get("/wx/social/posts/my", { page: page.value, size: 20 });
        if (res) {
          const records = res.records || [];
          list.value = page.value === 1 ? records : [...list.value, ...records];
          noMore.value = records.length < 20;
        }
      } catch (e) {
      }
    }
    function loadMore() {
      if (noMore.value)
        return;
      page.value++;
      fetchPosts();
    }
    common_vendor.onMounted(fetchPosts);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, k0, i0) => {
          return {
            a: common_vendor.t(item.content),
            b: "5ef90db4-0-" + i0,
            c: common_vendor.t(item.likeCount || 0),
            d: "5ef90db4-1-" + i0,
            e: common_vendor.t(item.commentCount || 0),
            f: common_vendor.t(item.createTime),
            g: item.id
          };
        }),
        b: common_vendor.p({
          name: "heart",
          size: "22",
          color: "#999"
        }),
        c: common_vendor.p({
          name: "chat",
          size: "22",
          color: "#999"
        }),
        d: !list.value.length
      }, !list.value.length ? {} : {}, {
        e: common_vendor.o(loadMore, "fa")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-5ef90db4"]]);
wx.createPage(MiniProgramPage);
