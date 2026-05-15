"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "alumni",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const { identityAuthStatus } = common_vendor.storeToRefs(userStore);
    const categoryTabs = [
      { key: "recommend", label: "推荐" },
      { key: "city", label: "同城" },
      { key: "year", label: "同届" },
      { key: "college", label: "同学院" },
      { key: "major", label: "同专业" },
      { key: "industry", label: "同行业" }
    ];
    const keyword = common_vendor.ref("");
    const activeTab = common_vendor.ref("recommend");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const refreshing = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const myInfo = common_vendor.reactive({
      city: "",
      graduationYear: null,
      college: "",
      major: "",
      industry: "",
      company: ""
    });
    const detailVisible = common_vendor.ref(false);
    const detailUser = common_vendor.ref({});
    const msgVisible = common_vendor.ref(false);
    const msgUser = common_vendor.ref({});
    const msgContent = common_vendor.ref("");
    const sending = common_vendor.ref(false);
    function buildParams() {
      const params = {
        page: page.value,
        size: 20
      };
      const kw = keyword.value.trim();
      if (kw)
        params.keyword = kw;
      switch (activeTab.value) {
        case "recommend":
          params.mode = "recommend";
          break;
        case "city":
          if (myInfo.city)
            params.city = myInfo.city;
          break;
        case "year":
          if (myInfo.graduationYear)
            params.graduationYear = myInfo.graduationYear;
          break;
        case "college":
          if (myInfo.college)
            params.college = myInfo.college;
          break;
        case "major":
          if (myInfo.major)
            params.major = myInfo.major;
          break;
        case "industry":
          if (myInfo.industry)
            params.industry = myInfo.industry;
          break;
      }
      return params;
    }
    function getMatchTags(user) {
      const tags = [];
      if (myInfo.college && user.college === myInfo.college)
        tags.push("同学院");
      if (myInfo.major && user.major === myInfo.major)
        tags.push("同专业");
      if (myInfo.industry && user.industry === myInfo.industry)
        tags.push("同行业");
      if (myInfo.city && user.currentCity === myInfo.city)
        tags.push("同城");
      if (myInfo.graduationYear && user.graduationYear === myInfo.graduationYear)
        tags.push("同届");
      if (myInfo.company && user.company === myInfo.company)
        tags.push("同单位");
      return tags;
    }
    function switchTab(key) {
      if (activeTab.value === key)
        return;
      activeTab.value = key;
      doSearch();
    }
    async function doSearch() {
      page.value = 1;
      list.value = [];
      noMore.value = false;
      await loadMore();
    }
    async function loadMore() {
      if (loading.value || noMore.value)
        return;
      loading.value = true;
      try {
        const params = buildParams();
        console.log("[找校友] 请求参数:", JSON.stringify(params));
        const res = await api_request.get("/wx/social/alumni/search", params);
        console.log("[找校友] 返回mode:", res && res.mode, "记录数:", res && res.records ? res.records.length : 0);
        const records = res && res.records ? res.records : [];
        list.value = [...list.value, ...records];
        if (records.length >= 20) {
          page.value++;
        } else {
          noMore.value = true;
        }
      } catch (e) {
        console.error("[找校友] 加载失败:", e);
        common_vendor.index.showToast({ title: "加载失败", icon: "none" });
      }
      loading.value = false;
    }
    async function onRefresh() {
      refreshing.value = true;
      await doSearch();
      refreshing.value = false;
    }
    function goDetail(user) {
      detailUser.value = user;
      detailVisible.value = true;
    }
    function goNearby() {
      common_vendor.index.showToast({ title: "附近校友功能开发中", icon: "none" });
    }
    function openMessage(user) {
      msgUser.value = user;
      msgContent.value = "";
      msgVisible.value = true;
    }
    async function doSendMessage() {
      const content = msgContent.value.trim();
      if (!content)
        return;
      sending.value = true;
      try {
        await api_request.post("/wx/user/messages/send", {
          toUserId: msgUser.value.id,
          content
        });
        common_vendor.index.showToast({ title: "发送成功", icon: "success" });
        msgVisible.value = false;
        detailVisible.value = false;
      } catch (e) {
      }
      sending.value = false;
    }
    async function exchangeCard(user) {
      const token = common_vendor.index.getStorageSync("token");
      if (!token)
        return common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      try {
        await api_request.post(`/wx/social/namecard/exchange/${user.id}`);
        common_vendor.index.showToast({ title: "名片交换成功", icon: "success" });
      } catch (e) {
      }
    }
    function initMyInfo() {
      const info = userStore.userInfo;
      if (info) {
        myInfo.city = info.currentCity || "";
        myInfo.graduationYear = info.graduationYear || null;
        myInfo.college = info.college || "";
        myInfo.major = info.major || "";
        myInfo.industry = info.industry || "";
        myInfo.company = info.company || "";
      }
    }
    async function ensureLogin() {
      if (userStore.skipAutoLogin) {
        userStore.clearSkipAutoLogin();
      }
      if (!userStore.token) {
        try {
          await userStore.wxLogin();
          await userStore.fetchUserInfo();
        } catch (e) {
        }
      } else if (!userStore.userInfo) {
        await userStore.fetchUserInfo();
      }
      initMyInfo();
      if (identityAuthStatus.value !== 1) {
        common_vendor.index.showToast({ title: "完成校友卡认证后可被其他校友搜索到", icon: "none", duration: 2e3 });
      }
    }
    common_vendor.onMounted(() => {
      doSearch();
      ensureLogin();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(goNearby, "24"),
        b: common_vendor.p({
          name: "search",
          size: "36",
          color: "#B0B0B0"
        }),
        c: common_vendor.o(doSearch, "c8"),
        d: keyword.value,
        e: common_vendor.o(($event) => keyword.value = $event.detail.value, "40"),
        f: common_vendor.f(categoryTabs, (tab, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(tab.label),
            b: activeTab.value === tab.key
          }, activeTab.value === tab.key ? {} : {}, {
            c: tab.key,
            d: activeTab.value === tab.key ? 1 : "",
            e: common_vendor.o(($event) => switchTab(tab.key), tab.key)
          });
        }),
        g: common_vendor.f(list.value, (user, k0, i0) => {
          return common_vendor.e({
            a: user.avatar || "/static/images/default-avatar.png",
            b: common_vendor.t(user.realName),
            c: user.gender === "男"
          }, user.gender === "男" ? {} : user.gender === "女" ? {} : {}, {
            d: user.gender === "女",
            e: getMatchTags(user).length > 0
          }, getMatchTags(user).length > 0 ? {
            f: common_vendor.f(getMatchTags(user).slice(0, 2), (tag, k1, i1) => {
              return {
                a: common_vendor.t(tag),
                b: tag
              };
            })
          } : {}, {
            g: common_vendor.t(user.enrollmentYear ? user.enrollmentYear + "级" : user.graduationYear ? user.graduationYear + "级" : ""),
            h: common_vendor.t((user.enrollmentYear || user.graduationYear) && user.major ? " · " : ""),
            i: common_vendor.t(user.major || ""),
            j: user.phone
          }, user.phone ? {
            k: common_vendor.t(user.phone)
          } : {}, {
            l: user.college
          }, user.college ? {
            m: common_vendor.t(user.college)
          } : {}, {
            n: user.industry
          }, user.industry ? {
            o: common_vendor.t(user.industry)
          } : {}, {
            p: user.currentCity
          }, user.currentCity ? {
            q: common_vendor.t(user.currentCity)
          } : {}, {
            r: "1e7ff49c-1-" + i0,
            s: user.id,
            t: common_vendor.o(($event) => goDetail(user), user.id)
          });
        }),
        h: common_vendor.p({
          name: "arrow-right",
          size: "32",
          color: "#CCCCCC"
        }),
        i: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? {
        j: common_vendor.p({
          name: "search",
          size: "80",
          color: "#DDD"
        })
      } : {}, {
        k: loading.value
      }, loading.value ? {} : {}, {
        l: !loading.value && list.value.length > 0
      }, !loading.value && list.value.length > 0 ? {
        m: common_vendor.p({
          name: "arrow-down",
          size: "28",
          color: "#1677FF"
        }),
        n: common_vendor.o(loadMore, "18")
      } : {}, {
        o: common_vendor.o(loadMore, "66"),
        p: common_vendor.o(onRefresh, "47"),
        q: refreshing.value,
        r: detailVisible.value
      }, detailVisible.value ? common_vendor.e({
        s: detailUser.value.avatar || "/static/images/default-avatar.png",
        t: common_vendor.o(($event) => openMessage(detailUser.value), "1f"),
        v: common_vendor.t(detailUser.value.realName),
        w: detailUser.value.gender
      }, detailUser.value.gender ? {
        x: common_vendor.t(detailUser.value.gender)
      } : {}, {
        y: detailUser.value.graduationYear
      }, detailUser.value.graduationYear ? {
        z: common_vendor.t(detailUser.value.graduationYear)
      } : {}, {
        A: detailUser.value.major
      }, detailUser.value.major ? {
        B: common_vendor.t(detailUser.value.major)
      } : {}, {
        C: detailUser.value.phone
      }, detailUser.value.phone ? {
        D: common_vendor.t(detailUser.value.phone)
      } : {}, {
        E: detailUser.value.college
      }, detailUser.value.college ? {
        F: common_vendor.t(detailUser.value.college)
      } : {}, {
        G: detailUser.value.company
      }, detailUser.value.company ? {
        H: common_vendor.t(detailUser.value.company)
      } : {}, {
        I: detailUser.value.position
      }, detailUser.value.position ? {
        J: common_vendor.t(detailUser.value.position)
      } : {}, {
        K: detailUser.value.industry
      }, detailUser.value.industry ? {
        L: common_vendor.t(detailUser.value.industry)
      } : {}, {
        M: detailUser.value.currentCity
      }, detailUser.value.currentCity ? {
        N: common_vendor.t(detailUser.value.currentCity)
      } : {}, {
        O: common_vendor.o(($event) => openMessage(detailUser.value), "68"),
        P: common_vendor.o(($event) => exchangeCard(detailUser.value), "e1"),
        Q: common_vendor.o(($event) => detailVisible.value = false, "21"),
        R: common_vendor.o(() => {
        }, "55"),
        S: common_vendor.o(($event) => detailVisible.value = false, "60")
      }) : {}, {
        T: msgVisible.value
      }, msgVisible.value ? common_vendor.e({
        U: msgUser.value.avatar || "/static/images/default-avatar.png",
        V: common_vendor.t(msgUser.value.realName),
        W: msgUser.value.phone
      }, msgUser.value.phone ? {
        X: common_vendor.t(msgUser.value.phone)
      } : {}, {
        Y: msgContent.value,
        Z: common_vendor.o(($event) => msgContent.value = $event.detail.value, "23"),
        aa: common_vendor.o(($event) => msgVisible.value = false, "68"),
        ab: common_vendor.t(sending.value ? "发送中..." : "发送"),
        ac: !msgContent.value.trim() || sending.value,
        ad: common_vendor.o(doSendMessage, "87"),
        ae: common_vendor.o(() => {
        }, "f2"),
        af: common_vendor.o(($event) => msgVisible.value = false, "ac")
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1e7ff49c"]]);
wx.createPage(MiniProgramPage);
