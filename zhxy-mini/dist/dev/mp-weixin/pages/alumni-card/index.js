"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const cardData = common_vendor.ref({ hasCard: false });
    const applying = common_vendor.ref(false);
    const rights = [
      { emoji: "🚗", name: "校园通行", desc: "出示校友卡可进入校园" },
      { emoji: "📖", name: "图书馆阅览", desc: "凭卡可进入图书馆阅览" },
      { emoji: "🍽️", name: "食堂就餐", desc: "可在校内食堂就餐" },
      { emoji: "🎉", name: "活动优先", desc: "优先报名参加校友活动" },
      { emoji: "🎁", name: "纪念品折扣", desc: "购买纪念品享校友专属优惠" }
    ];
    async function loadCard() {
      try {
        const data = await api_request.get("/wx/alumni-card/my");
        cardData.value = data || { hasCard: false };
      } catch (e) {
        console.error(e);
      }
    }
    async function applyCard() {
      if (userStore.needRegister) {
        common_vendor.index.showToast({ title: "请先注册账号", icon: "none" });
        setTimeout(() => common_vendor.index.navigateTo({ url: "/pages/auth/register" }), 800);
        return;
      }
      applying.value = true;
      try {
        await api_request.post("/wx/alumni-card/apply");
        common_vendor.index.showToast({ title: "申请已提交，请等待审核", icon: "success" });
        loadCard();
      } catch (e) {
      } finally {
        applying.value = false;
      }
    }
    common_vendor.onMounted(loadCard);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: cardData.value.hasCard
      }, cardData.value.hasCard ? common_vendor.e({
        b: common_assets._imports_0,
        c: common_assets._imports_0,
        d: common_vendor.t(cardData.value.name || "未认证"),
        e: common_vendor.t(cardData.value.degree || "本科"),
        f: common_vendor.t(cardData.value.graduationTime || "----年"),
        g: common_vendor.t(cardData.value.college || "----学院"),
        h: common_vendor.t(cardData.value.major || "----"),
        i: common_vendor.t(cardData.value.cardNo || "----------"),
        j: cardData.value.avatar || "/static/images/default-avatar.png",
        k: common_vendor.t(cardData.value.issueTime || "----- --  --"),
        l: cardData.value.cardStatus === 0
      }, cardData.value.cardStatus === 0 ? {} : {}) : {
        m: common_vendor.o(applyCard, "39"),
        n: applying.value
      }, {
        o: common_vendor.f(rights, (right, idx, i0) => {
          return {
            a: common_vendor.t(right.emoji),
            b: common_vendor.t(right.name),
            c: common_vendor.t(right.desc),
            d: idx
          };
        })
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-846335c8"]]);
wx.createPage(MiniProgramPage);
