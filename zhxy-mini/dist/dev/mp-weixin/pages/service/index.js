"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
if (!Math) {
  (ZhxyIcon + ZhxySectionCard)();
}
const ZhxyIcon = () => "../../components/zhxy-icon.js";
const ZhxySectionCard = () => "../../components/zhxy-section-card.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const banners = common_vendor.ref([]);
    const articles = common_vendor.ref([]);
    const services = [
      { key: "card", name: "电子校友卡", desc: "校友身份凭证", color: "#1677FF", bg: "#E6F4FF", path: "/pages/alumni-card/index" },
      { key: "visit", name: "返校预约", desc: "便捷预约返校", color: "#52C41A", bg: "#F0FFF4", path: "/subpages/service/visit" },
      { key: "org", name: "找组织", desc: "加入校友组织", color: "#FA8C16", bg: "#FFF3E0", path: "/pages/find/organization" },
      { key: "find", name: "找校友", desc: "发现同窗好友", color: "#1677FF", bg: "#E6F4FF", path: "/pages/find/alumni" },
      { key: "class", name: "找班级", desc: "重聚昔日同窗", color: "#2F54EB", bg: "#F0F5FF", path: "/pages/find/class" },
      { key: "activity", name: "校友活动", desc: "精彩校友活动", color: "#13C2C2", bg: "#E6FFFB", path: "/pages/activity/index" },
      { key: "donate", name: "在线捐赠", desc: "助力母校发展", color: "#F5222D", bg: "#FFF0F0", path: "/pages/donate/index" },
      { key: "album", name: "校友相册", desc: "珍藏校园记忆", color: "#EB2F96", bg: "#FFF0F6", path: "/subpages/service/album" },
      { key: "help", name: "校友互助", desc: "校友资源共享", color: "#FAAD14", bg: "#FFFBE6", path: "/pages/help/index" },
      { key: "enterprise", name: "校友企业", desc: "校友企业展示", color: "#722ED1", bg: "#F9F0FF", path: "/pages/find/enterprise" },
      { key: "magazine", name: "校友刊物", desc: "校友会刊阅读", color: "#FF4D4F", bg: "#FFF0F0", path: "/subpages/service/magazine" },
      { key: "shop", name: "纪念品商城", desc: "校园文创产品", color: "#EB2F96", bg: "#FFF0F6", path: "/subpages/service/shop" },
      { key: "home", name: "校友之家", desc: "校友服务大厅", color: "#13C2C2", bg: "#E6FFFB", path: "/subpages/service/home" },
      { key: "archive", name: "档案查询", desc: "学籍档案查询", color: "#2F54EB", bg: "#F0F5FF", path: "/subpages/service/archive" },
      { key: "feedback", name: "意见反馈", desc: "反馈意见建议", color: "#FA8C16", bg: "#FFF3E0", path: "/subpages/service/feedback" },
      { key: "lottery", name: "抽奖活动", desc: "校友专属福利", color: "#EB2F96", bg: "#FFF0F6", path: "/subpages/service/lottery" }
    ];
    common_vendor.onMounted(async () => {
      try {
        const res = await api_request.get("/cms/wx/articles", { page: 1, size: 10 });
        if (res && res.records) {
          articles.value = res.records;
          banners.value = res.records.filter((a) => a.coverImg).map((a) => ({ image: a.coverImg }));
        }
      } catch (e) {
      }
    });
    function formatDate(str) {
      if (!str)
        return "";
      return String(str).slice(0, 10);
    }
    function navigateTo(path) {
      common_vendor.index.navigateTo({ url: path });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: banners.value.length
      }, banners.value.length ? {
        b: common_vendor.f(banners.value, (item, idx, i0) => {
          return {
            a: item.image,
            b: idx
          };
        })
      } : {}, {
        c: common_vendor.f(services, (item, k0, i0) => {
          return {
            a: "1070971e-0-" + i0,
            b: common_vendor.p({
              type: "service",
              name: item.key,
              size: 44,
              color: item.color
            }),
            c: item.bg,
            d: common_vendor.t(item.name),
            e: common_vendor.t(item.desc),
            f: item.key,
            g: common_vendor.o(($event) => navigateTo(item.path), item.key)
          };
        }),
        d: articles.value.length
      }, articles.value.length ? {
        e: common_vendor.f(articles.value.slice(0, 8), (item, idx, i0) => {
          return {
            a: common_vendor.t(item.title),
            b: common_vendor.t(formatDate(item.publishTime || item.createTime)),
            c: idx
          };
        }),
        f: common_vendor.p({
          title: "最新资讯"
        })
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1070971e"]]);
wx.createPage(MiniProgramPage);
