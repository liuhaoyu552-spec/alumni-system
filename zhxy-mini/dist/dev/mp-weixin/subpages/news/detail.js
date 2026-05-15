"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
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
  __name: "detail",
  setup(__props) {
    const article = common_vendor.ref(null);
    const loading = common_vendor.ref(true);
    const contentType = common_vendor.ref("news");
    common_vendor.onMounted(() => {
      var _a;
      const pages = getCurrentPages();
      const opts = ((_a = pages[pages.length - 1]) == null ? void 0 : _a.options) || {};
      const id = opts.id;
      contentType.value = opts.type || "news";
      if (id)
        fetchDetail(id);
      else
        loading.value = false;
    });
    async function fetchDetail(id) {
      loading.value = true;
      try {
        const apiPath = contentType.value === "notice" ? `/cms/notices/${id}` : `/cms/news/${id}`;
        const data = await api_request.get(apiPath);
        article.value = data;
      } catch (e) {
        common_vendor.index.showToast({ title: "加载失败，请重试", icon: "none" });
      }
      loading.value = false;
    }
    function formatDate(str) {
      if (!str)
        return "";
      const s = String(str);
      return s.length >= 10 ? s.slice(0, 10) : s;
    }
    function formatRichText(content) {
      if (!content)
        return "";
      if (/<[^>]+>/.test(content))
        return content;
      return content.split("\n").filter(Boolean).map((p) => `<p style="margin-bottom:16rpx;line-height:1.8">${p}</p>`).join("");
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: loading.value
      }, loading.value ? {
        b: common_vendor.p({
          mode: "circle",
          size: "40",
          color: "#C0392B"
        })
      } : article.value ? common_vendor.e({
        d: common_vendor.t(article.value.title),
        e: common_vendor.p({
          name: "calendar",
          size: "24",
          color: "#C0392B"
        }),
        f: common_vendor.t(formatDate(article.value.publishTime || article.value.createTime)),
        g: common_vendor.p({
          name: "eye",
          size: "24",
          color: "#999"
        }),
        h: common_vendor.t(article.value.viewCount || 0),
        i: article.value.coverImg
      }, article.value.coverImg ? {
        j: article.value.coverImg
      } : {}, {
        k: article.value.summary
      }, article.value.summary ? {
        l: common_vendor.t(article.value.summary)
      } : {}, {
        m: article.value.content
      }, article.value.content ? {
        n: formatRichText(article.value.content)
      } : {}) : {}, {
        c: article.value
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-2fe75e12"]]);
wx.createPage(MiniProgramPage);
