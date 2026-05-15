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
    const fromRegister = common_vendor.ref(false);
    common_vendor.onLoad((options) => {
      fromRegister.value = (options == null ? void 0 : options.from) === "register";
    });
    const SERVER_BASE = api_request.BASE_URL.replace(/\/api\/?$/, "");
    function resolveImage(url) {
      if (!url)
        return "/static/images/default-avatar.png";
      if (url.startsWith("http"))
        return url;
      if (url.startsWith("/uploads/"))
        return SERVER_BASE + url;
      return url;
    }
    function formatTime(val) {
      if (!val)
        return "";
      const s = String(val);
      return s.length >= 10 ? s.slice(0, 10) : s;
    }
    const rightLabelMap = {
      "校园通行": { emoji: "🚗", desc: "出示校友卡可进入校园" },
      "图书馆阅览": { emoji: "📖", desc: "凭卡可进入图书馆阅览" },
      "食堂就餐": { emoji: "🍽️", desc: "可在校内食堂就餐" },
      "活动优先报名": { emoji: "🎉", desc: "优先报名参加校友活动" },
      "纪念品折扣": { emoji: "🎁", desc: "购买纪念品享校友专属优惠" }
    };
    const rights = common_vendor.computed(() => {
      const list = cardData.value.rights;
      if (list && list.length) {
        return list.map((r) => {
          const meta = rightLabelMap[r] || { emoji: "⭐", desc: "校友专属权益" };
          return { emoji: meta.emoji, name: r, desc: meta.desc };
        });
      }
      return [
        { emoji: "🚗", name: "校园通行", desc: "出示校友卡可进入校园" },
        { emoji: "📖", name: "图书馆阅览", desc: "凭卡可进入图书馆阅览" },
        { emoji: "🍽️", name: "食堂就餐", desc: "可在校内食堂就餐" },
        { emoji: "🎉", name: "活动优先", desc: "优先报名参加校友活动" },
        { emoji: "🎁", name: "纪念品折扣", desc: "购买纪念品享校友专属优惠" }
      ];
    });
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
        a: fromRegister.value
      }, fromRegister.value ? {} : {}, {
        b: cardData.value.hasCard
      }, cardData.value.hasCard ? common_vendor.e({
        c: common_assets._imports_0,
        d: common_assets._imports_0,
        e: common_vendor.t(cardData.value.name || "未认证"),
        f: common_vendor.t(cardData.value.educationLevel || cardData.value.education || "本科"),
        g: common_vendor.t(cardData.value.graduationYear ? cardData.value.graduationYear + "年" : "----年"),
        h: common_vendor.t(cardData.value.college || "----学院"),
        i: common_vendor.t(cardData.value.major || "----"),
        j: common_vendor.t(cardData.value.cardNo || "----------"),
        k: cardData.value.photo
      }, cardData.value.photo ? {
        l: resolveImage(cardData.value.photo)
      } : {
        m: resolveImage(cardData.value.avatar)
      }, {
        n: common_vendor.t(formatTime(cardData.value.applyTime) || "----- --  --"),
        o: cardData.value.cardStatus === 0
      }, cardData.value.cardStatus === 0 ? {} : {}) : {
        p: common_vendor.o(applyCard, "b0"),
        q: applying.value
      }, {
        r: common_vendor.f(rights.value, (right, idx, i0) => {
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
