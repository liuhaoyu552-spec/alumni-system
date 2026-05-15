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
  __name: "settings",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const { userInfo } = common_vendor.storeToRefs(userStore);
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
    const avatarSrc = common_vendor.computed(() => {
      var _a;
      const avatar = (_a = userInfo.value) == null ? void 0 : _a.avatar;
      return avatar ? resolveImage(avatar) : "/static/images/default-avatar.png";
    });
    const showPwdModal = common_vendor.ref(false);
    const showPhoneModal = common_vendor.ref(false);
    const showNicknameModal = common_vendor.ref(false);
    const showAvatarSheet = common_vendor.ref(false);
    const uploadingAvatar = common_vendor.ref(false);
    const changingPwd = common_vendor.ref(false);
    const bindingPhone = common_vendor.ref(false);
    const changingNickname = common_vendor.ref(false);
    const pwdForm = common_vendor.reactive({ oldPassword: "", newPassword: "", confirmPassword: "" });
    const phoneForm = common_vendor.reactive({ phone: "" });
    const nicknameForm = common_vendor.reactive({ nickname: "" });
    common_vendor.onMounted(async () => {
      await userStore.fetchUserInfo();
    });
    async function submitChangePassword() {
      if (!pwdForm.oldPassword || !pwdForm.newPassword) {
        return common_vendor.index.showToast({ title: "请填写密码", icon: "none" });
      }
      if (pwdForm.newPassword.length < 6) {
        return common_vendor.index.showToast({ title: "密码至少6位", icon: "none" });
      }
      if (pwdForm.newPassword !== pwdForm.confirmPassword) {
        return common_vendor.index.showToast({ title: "两次密码不一致", icon: "none" });
      }
      changingPwd.value = true;
      try {
        await api_request.post("/wx/user/change-password", {
          oldPassword: pwdForm.oldPassword,
          newPassword: pwdForm.newPassword
        });
        common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        showPwdModal.value = false;
        pwdForm.oldPassword = "";
        pwdForm.newPassword = "";
        pwdForm.confirmPassword = "";
      } catch (e) {
        common_vendor.index.showToast({ title: "修改失败，请重试", icon: "none" });
      }
      changingPwd.value = false;
    }
    function openNicknameModal() {
      nicknameForm.nickname = userInfo.value && userInfo.value.nickname || "";
      showNicknameModal.value = true;
    }
    async function submitNickname() {
      if (!nicknameForm.nickname || !nicknameForm.nickname.trim()) {
        return common_vendor.index.showToast({ title: "请输入昵称", icon: "none" });
      }
      changingNickname.value = true;
      try {
        await api_request.post("/wx/user/update-profile", { nickname: nicknameForm.nickname.trim() });
        common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        showNicknameModal.value = false;
        nicknameForm.nickname = "";
        await userStore.fetchUserInfo();
      } catch (e) {
        common_vendor.index.showToast({ title: "修改失败，请重试", icon: "none" });
      }
      changingNickname.value = false;
    }
    async function submitBindPhone() {
      if (!phoneForm.phone || phoneForm.phone.length !== 11) {
        return common_vendor.index.showToast({ title: "请输入正确手机号", icon: "none" });
      }
      bindingPhone.value = true;
      try {
        await api_request.post("/wx/user/bind-phone", { phone: phoneForm.phone });
        common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        showPhoneModal.value = false;
        phoneForm.phone = "";
        userStore.fetchUserInfo();
      } catch (e) {
        common_vendor.index.showToast({ title: "修改失败，请重试", icon: "none" });
      }
      bindingPhone.value = false;
    }
    function onChooseAvatar(e) {
      var _a;
      const url = (_a = e.detail) == null ? void 0 : _a.avatarUrl;
      if (url)
        uploadAvatar(url);
    }
    function chooseFromAlbum() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album"],
        success: (res) => uploadAvatar(res.tempFilePaths[0]),
        fail: () => common_vendor.index.showToast({ title: "取消选择", icon: "none" })
      });
    }
    function takePhoto() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["camera"],
        success: (res) => uploadAvatar(res.tempFilePaths[0]),
        fail: () => common_vendor.index.showToast({ title: "取消拍照", icon: "none" })
      });
    }
    async function uploadAvatar(filePath) {
      showAvatarSheet.value = false;
      uploadingAvatar.value = true;
      try {
        const token = common_vendor.index.getStorageSync("token");
        const uploadRes = await new Promise((resolve, reject) => {
          common_vendor.index.uploadFile({
            url: api_request.BASE_URL + "/wx/upload/avatar",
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
        if (uploadRes && uploadRes.avatar) {
          userStore.userInfo = { ...userStore.userInfo, avatar: uploadRes.avatar };
        }
        await userStore.fetchUserInfo();
        common_vendor.index.showToast({ title: "头像更新成功", icon: "success" });
      } catch (e) {
        common_vendor.index.showToast({ title: "上传失败，请重试", icon: "none" });
      }
      uploadingAvatar.value = false;
    }
    async function handleLogout() {
      userStore.logout();
      common_vendor.index.reLaunch({
        url: "/pages/auth/welcome",
        fail() {
          common_vendor.index.switchTab({
            url: "/pages/user/index",
            success() {
              common_vendor.index.redirectTo({ url: "/pages/auth/welcome" });
            },
            fail() {
              common_vendor.index.redirectTo({ url: "/pages/auth/welcome" });
            }
          });
        }
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: avatarSrc.value,
        b: common_vendor.o(($event) => showAvatarSheet.value = true, "d3"),
        c: common_vendor.t(common_vendor.unref(userInfo).nickname || "-"),
        d: common_vendor.o(openNicknameModal, "a0"),
        e: common_vendor.t(common_vendor.unref(userInfo).phone || "-"),
        f: common_vendor.o(($event) => showPwdModal.value = true, "10"),
        g: common_vendor.o(($event) => showPhoneModal.value = true, "6b"),
        h: common_vendor.o(handleLogout, "16"),
        i: showAvatarSheet.value
      }, showAvatarSheet.value ? {
        j: common_vendor.p({
          name: "weixin-fill",
          size: "40",
          color: "#09BB07"
        }),
        k: common_vendor.o(onChooseAvatar, "74"),
        l: common_vendor.p({
          name: "photo",
          size: "40",
          color: "#1677FF"
        }),
        m: common_vendor.o(chooseFromAlbum, "21"),
        n: common_vendor.p({
          name: "camera-fill",
          size: "40",
          color: "#FA8C16"
        }),
        o: common_vendor.o(takePhoto, "c2"),
        p: common_vendor.o(($event) => showAvatarSheet.value = false, "5b"),
        q: common_vendor.o(() => {
        }, "04"),
        r: common_vendor.o(($event) => showAvatarSheet.value = false, "d3")
      } : {}, {
        s: showPwdModal.value
      }, showPwdModal.value ? {
        t: pwdForm.oldPassword,
        v: common_vendor.o(($event) => pwdForm.oldPassword = $event.detail.value, "80"),
        w: pwdForm.newPassword,
        x: common_vendor.o(($event) => pwdForm.newPassword = $event.detail.value, "fc"),
        y: pwdForm.confirmPassword,
        z: common_vendor.o(($event) => pwdForm.confirmPassword = $event.detail.value, "54"),
        A: common_vendor.o(submitChangePassword, "1e"),
        B: changingPwd.value,
        C: common_vendor.o(() => {
        }, "03"),
        D: common_vendor.o(($event) => showPwdModal.value = false, "6c")
      } : {}, {
        E: showNicknameModal.value
      }, showNicknameModal.value ? {
        F: nicknameForm.nickname,
        G: common_vendor.o(($event) => nicknameForm.nickname = $event.detail.value, "63"),
        H: common_vendor.o(submitNickname, "6e"),
        I: changingNickname.value,
        J: common_vendor.o(() => {
        }, "62"),
        K: common_vendor.o(($event) => showNicknameModal.value = false, "3d")
      } : {}, {
        L: showPhoneModal.value
      }, showPhoneModal.value ? {
        M: phoneForm.phone,
        N: common_vendor.o(($event) => phoneForm.phone = $event.detail.value, "59"),
        O: common_vendor.o(submitBindPhone, "2b"),
        P: bindingPhone.value,
        Q: common_vendor.o(() => {
        }, "b6"),
        R: common_vendor.o(($event) => showPhoneModal.value = false, "53")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-afd54304"]]);
wx.createPage(MiniProgramPage);
