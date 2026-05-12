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
  __name: "register",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const step = common_vendor.ref(0);
    const username = common_vendor.ref("");
    const phone = common_vendor.ref("");
    const password = common_vendor.ref("");
    const confirmPwd = common_vendor.ref("");
    const showPwd = common_vendor.ref(false);
    const submitting = common_vendor.ref(false);
    const uploadingAvatar = common_vendor.ref(false);
    const avatarUrl = common_vendor.ref("");
    const avatarFile = common_vendor.ref(null);
    const showAvatarSheet = common_vendor.ref(false);
    function getWxCode() {
      return new Promise((resolve, reject) => {
        common_vendor.index.login({
          provider: "weixin",
          success: (res) => {
            if (res.code) resolve(res.code);
            else reject(new Error("wx.login returned no code"));
          },
          fail: reject
        });
      });
    }
    async function ensureLogin() {
      if (userStore.token) return;
      try {
        await userStore.wxLogin();
      } catch (e) {
        common_vendor.index.showToast({ title: "请先授权微信登录", icon: "none" });
        throw e;
      }
    }
    async function handleRegister() {
      if (!username.value || !username.value.trim()) {
        return common_vendor.index.showToast({ title: "请输入用户名", icon: "none" });
      }
      if (!phone.value || phone.value.length !== 11) {
        return common_vendor.index.showToast({ title: "请输入正确的手机号", icon: "none" });
      }
      if (!password.value || password.value.length < 6) {
        return common_vendor.index.showToast({ title: "密码至少6位", icon: "none" });
      }
      if (password.value !== confirmPwd.value) {
        return common_vendor.index.showToast({ title: "两次密码输入不一致", icon: "none" });
      }
      submitting.value = true;
      try {
        await ensureLogin();
        const wxCode = await getWxCode();
        await api_request.post("/wx/register", {
          username: username.value.trim(),
          phone: phone.value,
          password: password.value,
          code: wxCode
        });
        common_vendor.index.showToast({ title: "注册成功", icon: "success" });
        await userStore.fetchUserInfo();
        step.value = 1;
      } catch (e) {
      }
      submitting.value = false;
    }
    function onChooseAvatar(e) {
      var _a;
      const url = (_a = e.detail) == null ? void 0 : _a.avatarUrl;
      if (url) {
        avatarUrl.value = url;
        avatarFile.value = url;
      }
    }
    function chooseFromAlbum() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album"],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          avatarUrl.value = tempFilePath;
          avatarFile.value = tempFilePath;
        },
        fail: () => {
          common_vendor.index.showToast({ title: "取消选择", icon: "none" });
        }
      });
    }
    async function handleSubmitAvatar(skip) {
      uploadingAvatar.value = true;
      try {
        if (avatarFile.value && skip !== "skip") {
          try {
            const token = common_vendor.index.getStorageSync("token");
            await new Promise((resolve, reject) => {
              common_vendor.index.uploadFile({
                url: api_request.BASE_URL + "/wx/upload/avatar",
                filePath: avatarFile.value,
                name: "file",
                header: { Authorization: token ? `Bearer ${token}` : "" },
                success: (res) => {
                  try {
                    const data = JSON.parse(res.data);
                    if (data.code === 200)
                      resolve(data);
                    else
                      reject(new Error(data.msg || "上传失败"));
                  } catch (e) {
                    resolve(res);
                  }
                },
                fail: reject
              });
            });
            await userStore.fetchUserInfo();
          } catch (e) {
            console.error("头像上传失败:", e);
          }
        }
        step.value = 2;
      } finally {
        uploadingAvatar.value = false;
      }
    }
    function goToUser() {
      common_vendor.index.switchTab({ url: "/pages/user/index" });
    }
    function navigateTo(path) {
      common_vendor.index.navigateTo({ url: path });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: step.value === 1 ? 1 : "",
        b: common_vendor.t(step.value === 2 ? "" : "2"),
        c: step.value === 2
      }, step.value === 2 ? {
        d: common_vendor.p({
          name: "checkmark",
          size: "24",
          color: "#fff"
        })
      } : {}, {
        e: step.value === 1 ? 1 : "",
        f: step.value === 2 ? 1 : "",
        g: step.value === 0
      }, step.value === 0 ? {
        h: common_vendor.p({
          name: "account",
          size: "36",
          color: "#1677FF"
        }),
        i: username.value,
        j: common_vendor.o(($event) => username.value = $event.detail.value, "1b"),
        k: common_vendor.p({
          name: "phone",
          size: "36",
          color: "#1677FF"
        }),
        l: phone.value,
        m: common_vendor.o(($event) => phone.value = $event.detail.value, "eb"),
        n: common_vendor.p({
          name: "lock-fill",
          size: "36",
          color: "#1677FF"
        }),
        o: !showPwd.value,
        p: password.value,
        q: common_vendor.o(($event) => password.value = $event.detail.value, "f6"),
        r: common_vendor.o(($event) => showPwd.value = !showPwd.value, "d9"),
        s: common_vendor.p({
          name: showPwd.value ? "eye" : "eye-off",
          size: "36",
          color: "#BBBBBB"
        }),
        t: common_vendor.p({
          name: "lock-fill",
          size: "36",
          color: "#1677FF"
        }),
        v: !showPwd.value,
        w: confirmPwd.value,
        x: common_vendor.o(($event) => confirmPwd.value = $event.detail.value, "81"),
        y: common_vendor.o(handleRegister, "0a"),
        z: submitting.value
      } : {}, {
        A: step.value === 1
      }, step.value === 1 ? common_vendor.e({
        B: avatarUrl.value
      }, avatarUrl.value ? {
        C: avatarUrl.value
      } : {
        D: common_vendor.p({
          name: "camera",
          size: "64",
          color: "#CCCCCC"
        })
      }, {
        E: common_vendor.o(($event) => showAvatarSheet.value = true, "d1"),
        F: common_vendor.p({
          name: "weixin-fill",
          size: "40",
          color: "#09BB07"
        }),
        G: common_vendor.o(onChooseAvatar, "59"),
        H: common_vendor.p({
          name: "photo",
          size: "40",
          color: "#1677FF"
        }),
        I: common_vendor.o(chooseFromAlbum, "97"),
        J: common_vendor.o(($event) => handleSubmitAvatar(), "d4"),
        K: uploadingAvatar.value,
        L: common_vendor.o(($event) => handleSubmitAvatar("skip"), "f0")
      }) : {}, {
        M: step.value === 2
      }, step.value === 2 ? {
        N: common_vendor.p({
          name: "checkmark-circle-fill",
          size: "72",
          color: "#52C41A"
        }),
        O: common_vendor.o(goToUser, "a4")
      } : {}, {
        P: step.value === 0
      }, step.value === 0 ? {
        Q: common_vendor.o(($event) => navigateTo("/subpages/user/agreement"), "0f"),
        R: common_vendor.o(($event) => navigateTo("/subpages/user/privacy"), "8b")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-3d5ab0d5"]]);
wx.createPage(MiniProgramPage);
