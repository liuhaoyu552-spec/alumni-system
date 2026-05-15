"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const store_user = require("../../store/user.js");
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
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const { userInfo, realAuthStatus, identityAuthStatus } = common_vendor.storeToRefs(userStore);
    const SERVER_BASE = api_request.BASE_URL.replace(/\/api\/?$/, "");
    function resolveImage(url) {
      if (!url)
        return "/static/images/default-avatar.png";
      if (url.startsWith("http"))
        return url;
      if (url.startsWith("/uploads/"))
        return SERVER_BASE + url;
      if (url.startsWith("/static/"))
        return url;
      return url;
    }
    const statusBarHeight = common_vendor.ref(20);
    const alumniCard = common_vendor.ref(null);
    const points = common_vendor.ref(0);
    const couponCount = common_vendor.ref(0);
    const cardCount = common_vendor.ref(0);
    const orgCount = common_vendor.ref(0);
    const currentTime = common_vendor.ref("");
    const showCardPhotoSheet = common_vendor.ref(false);
    let timer = null;
    common_vendor.computed(() => realAuthStatus.value === 1 && identityAuthStatus.value === 1);
    const showAlumniCard = common_vendor.computed(() => {
      return alumniCard.value && alumniCard.value.hasCard && alumniCard.value.cardStatus === 1;
    });
    const displayName = common_vendor.computed(() => {
      if (!userInfo.value)
        return "校友";
      if (identityAuthStatus.value === 1) {
        return userInfo.value.realName || userInfo.value.username || "校友";
      }
      return userInfo.value.username || userInfo.value.realName || userInfo.value.nickname || "校友";
    });
    function updateTime() {
      const now = /* @__PURE__ */ new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, "0");
      const d = String(now.getDate()).padStart(2, "0");
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      currentTime.value = `${y}-${m}-${d} | ${hh}:${mm}:${ss}`;
    }
    common_vendor.onMounted(async () => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 20;
      await userStore.loginIfNeeded();
      if (userStore.token) {
        await userStore.fetchUserInfo();
        if (userStore.needRegister) {
          common_vendor.index.navigateTo({ url: "/pages/auth/register" });
          return;
        }
        loadProfileData();
      } else {
        alumniCard.value = null;
        points.value = 0;
        couponCount.value = 0;
        cardCount.value = 0;
        orgCount.value = 0;
      }
      updateTime();
      timer = setInterval(updateTime, 1e3);
    });
    common_vendor.onUnmounted(() => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    });
    common_vendor.onShow(async () => {
      if (userStore.token) {
        await userStore.fetchUserInfo();
        loadProfileData();
      }
    });
    async function loadProfileData() {
      try {
        const card = await api_request.get("/wx/alumni-card/my");
        if (card && card.hasCard)
          alumniCard.value = card;
      } catch (e) {
      }
      try {
        const pts = await api_request.get("/wx/points/my");
        if (pts)
          points.value = pts.totalPoints || 0;
      } catch (e) {
      }
      try {
        const coupons = await api_request.get("/wx/service/my-coupons");
        if (Array.isArray(coupons))
          couponCount.value = coupons.length;
      } catch (e) {
      }
      try {
        const nc = await api_request.get("/wx/social/namecard/count");
        if (nc)
          cardCount.value = nc.count || 0;
      } catch (e) {
      }
      try {
        const orgs = await api_request.get("/wx/social/orgs/my/count");
        if (orgs)
          orgCount.value = orgs.count || 0;
      } catch (e) {
      }
    }
    function takeCardPhoto() {
      showCardPhotoSheet.value = false;
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["camera"],
        success: (res) => uploadCardPhoto(res.tempFilePaths[0]),
        fail: () => common_vendor.index.showToast({ title: "取消拍照", icon: "none" })
      });
    }
    function chooseCardPhotoFromAlbum() {
      showCardPhotoSheet.value = false;
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album"],
        success: (res) => uploadCardPhoto(res.tempFilePaths[0]),
        fail: () => common_vendor.index.showToast({ title: "取消选择", icon: "none" })
      });
    }
    async function uploadCardPhoto(filePath) {
      try {
        const token = common_vendor.index.getStorageSync("token");
        const uploadRes = await new Promise((resolve, reject) => {
          common_vendor.index.uploadFile({
            url: api_request.BASE_URL + "/wx/alumni-card/upload-photo",
            filePath,
            name: "file",
            header: { Authorization: token ? `Bearer ${token}` : "" },
            success: (res) => {
              try {
                const data = JSON.parse(res.data);
                if (data.code === 200)
                  resolve(data.data);
                else
                  reject(new Error(data.msg || "上传失败"));
              } catch (e) {
                resolve(res);
              }
            },
            fail: reject
          });
        });
        if (uploadRes && uploadRes.photo) {
          alumniCard.value = { ...alumniCard.value, photo: uploadRes.photo };
        }
        await loadProfileData();
        common_vendor.index.showToast({ title: "校友卡照片更新成功", icon: "success" });
      } catch (e) {
        common_vendor.index.showToast({ title: "上传失败，请重试", icon: "none" });
      }
    }
    function navigateTo(path) {
      common_vendor.index.navigateTo({ url: path });
    }
    function goToSettings() {
      common_vendor.index.navigateTo({ url: "/subpages/user/settings" });
    }
    function goToUserHome() {
      if (identityAuthStatus.value === 1) {
        common_vendor.index.navigateTo({ url: "/subpages/user/archive" });
      } else {
        common_vendor.index.navigateTo({ url: "/pages/auth/identity" });
      }
    }
    function goToIdentityAuth() {
      common_vendor.index.navigateTo({ url: "/pages/auth/identity" });
    }
    return (_ctx, _cache) => {
      var _a, _b;
      return common_vendor.e({
        a: resolveImage((_a = common_vendor.unref(userInfo)) == null ? void 0 : _a.avatar),
        b: common_vendor.o(goToSettings, "ba"),
        c: common_vendor.t(displayName.value),
        d: common_vendor.unref(identityAuthStatus) === 1
      }, common_vendor.unref(identityAuthStatus) === 1 ? {} : {
        e: common_vendor.o(goToIdentityAuth, "d7")
      }, {
        f: common_vendor.unref(identityAuthStatus) === 1
      }, common_vendor.unref(identityAuthStatus) === 1 ? {
        g: common_vendor.p({
          name: "account",
          size: "26",
          color: "#fff"
        }),
        h: common_vendor.o(goToUserHome, "cb")
      } : {
        i: common_vendor.p({
          name: "info-circle",
          size: "26",
          color: "#fff"
        }),
        j: common_vendor.o(goToIdentityAuth, "24")
      }, {
        k: statusBarHeight.value + 10 + "px",
        l: showAlumniCard.value
      }, showAlumniCard.value ? common_vendor.e({
        m: common_assets._imports_0,
        n: common_assets._imports_0,
        o: common_vendor.t(alumniCard.value.name || ((_b = common_vendor.unref(userInfo)) == null ? void 0 : _b.realName) || "-"),
        p: common_vendor.t(alumniCard.value.educationLevel || alumniCard.value.education || "-"),
        q: alumniCard.value.graduationYear
      }, alumniCard.value.graduationYear ? {
        r: common_vendor.t(alumniCard.value.graduationYear)
      } : {}, {
        s: alumniCard.value.college
      }, alumniCard.value.college ? {
        t: common_vendor.t(alumniCard.value.college)
      } : {}, {
        v: alumniCard.value.major
      }, alumniCard.value.major ? {
        w: common_vendor.t(alumniCard.value.major)
      } : {}, {
        x: common_vendor.t(alumniCard.value.cardNo),
        y: alumniCard.value.photo
      }, alumniCard.value.photo ? {
        z: resolveImage(alumniCard.value.photo)
      } : {
        A: common_vendor.p({
          name: "camera",
          size: "36",
          color: "#CCBBBB"
        }),
        B: common_vendor.o(($event) => showCardPhotoSheet.value = true, "8d")
      }, {
        C: common_vendor.o(($event) => showCardPhotoSheet.value = true, "bd"),
        D: common_vendor.t(currentTime.value)
      }) : {}, {
        E: common_vendor.t(cardCount.value),
        F: common_vendor.o(($event) => navigateTo("/subpages/user/cards"), "66"),
        G: common_vendor.t(couponCount.value),
        H: common_vendor.o(($event) => navigateTo("/subpages/user/coupons"), "d7"),
        I: common_vendor.t(points.value),
        J: common_vendor.o(($event) => navigateTo("/subpages/user/points"), "7c"),
        K: common_vendor.p({
          name: "file-text",
          size: "36",
          color: "#1677FF"
        }),
        L: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        M: common_vendor.o(($event) => navigateTo("/subpages/user/cards"), "50"),
        N: common_vendor.p({
          name: "bell",
          size: "36",
          color: "#FA8C16"
        }),
        O: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        P: common_vendor.o(($event) => navigateTo("/subpages/user/messages"), "41"),
        Q: common_vendor.p({
          name: "bookmark",
          size: "36",
          color: "#722ED1"
        }),
        R: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        S: common_vendor.o(($event) => navigateTo("/subpages/user/archive"), "02"),
        T: common_vendor.p({
          name: "grid",
          size: "36",
          color: "#52C41A"
        }),
        U: common_vendor.t(orgCount.value),
        V: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        W: common_vendor.o(($event) => navigateTo("/subpages/user/orgs"), "7b"),
        X: common_vendor.p({
          name: "calendar",
          size: "36",
          color: "#EB2F96"
        }),
        Y: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        Z: common_vendor.o(($event) => navigateTo("/subpages/user/activities"), "f7"),
        aa: common_vendor.p({
          name: "edit-pen",
          size: "36",
          color: "#13C2C2"
        }),
        ab: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        ac: common_vendor.o(($event) => navigateTo("/subpages/user/posts"), "4b"),
        ad: common_vendor.p({
          name: "setting",
          size: "36",
          color: "#666666"
        }),
        ae: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        }),
        af: common_vendor.o(($event) => navigateTo("/subpages/user/settings"), "41"),
        ag: showCardPhotoSheet.value
      }, showCardPhotoSheet.value ? {
        ah: common_vendor.p({
          name: "camera-fill",
          size: "40",
          color: "#FA8C16"
        }),
        ai: common_vendor.o(takeCardPhoto, "f3"),
        aj: common_vendor.p({
          name: "photo",
          size: "40",
          color: "#1677FF"
        }),
        ak: common_vendor.o(chooseCardPhotoFromAlbum, "9b"),
        al: common_vendor.o(($event) => showCardPhotoSheet.value = false, "51"),
        am: common_vendor.o(() => {
        }, "e0"),
        an: common_vendor.o(($event) => showCardPhotoSheet.value = false, "f4")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-642c545b"]]);
wx.createPage(MiniProgramPage);
