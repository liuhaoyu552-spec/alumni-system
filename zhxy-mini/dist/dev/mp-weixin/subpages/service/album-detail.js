"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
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
  __name: "album-detail",
  setup(__props) {
    const albumId = common_vendor.ref(null);
    const album = common_vendor.ref({});
    const photos = common_vendor.ref([]);
    const currentIndex = common_vendor.ref(0);
    const systemInfo = common_vendor.ref({ windowWidth: 375 });
    const currentPhoto = common_vendor.computed(() => {
      if (photos.value.length > 0 && currentIndex.value < photos.value.length) {
        return photos.value[currentIndex.value];
      }
      return null;
    });
    const recentPhotos = common_vendor.computed(() => {
      return photos.value.slice(0, 8);
    });
    const displayItems = common_vendor.computed(() => {
      const width = systemInfo.value.windowWidth || 375;
      return width < 340 ? 2 : 3;
    });
    common_vendor.onMounted(() => {
      var _a;
      const pages = getCurrentPages();
      const page = pages[pages.length - 1];
      const options = ((_a = page.$page) == null ? void 0 : _a.options) || page.options || {};
      if (options.id) {
        albumId.value = Number(options.id);
        loadAlbumDetail();
      }
      systemInfo.value = common_vendor.index.getSystemInfoSync();
    });
    async function loadAlbumDetail() {
      try {
        const res = await api_request.get(`/wx/social/albums/${albumId.value}`);
        if (res && res.album) {
          album.value = res.album;
          photos.value = res.photos || [];
        }
      } catch (e) {
        console.error("加载相册详情失败:", e);
      }
    }
    function getPhotoUrl(url) {
      if (!url)
        return "/static/images/default-banner.png";
      if (url.startsWith("http"))
        return url;
      if (url.startsWith("/uploads/")) {
        const base = api_request.BASE_URL.replace("/api", "");
        return base + url;
      }
      return url;
    }
    function onSwiperChange(e) {
      currentIndex.value = e.detail.current;
    }
    function goPrev() {
      if (photos.value.length === 0)
        return;
      const len = photos.value.length;
      currentIndex.value = (currentIndex.value - 1 + len) % len;
    }
    function goNext() {
      if (photos.value.length === 0)
        return;
      const len = photos.value.length;
      currentIndex.value = (currentIndex.value + 1) % len;
    }
    function previewImage(idx) {
      const urls = photos.value.map((p) => getPhotoUrl(p.photoUrl));
      common_vendor.index.previewImage({
        urls,
        current: idx
      });
    }
    function jumpToPhoto(carouselIdx) {
      currentIndex.value = carouselIdx;
    }
    function chooseAndUpload() {
      common_vendor.index.chooseImage({
        count: 9,
        sizeType: ["compressed", "original"],
        sourceType: ["album", "camera"],
        success(res) {
          const tempFiles = res.tempFiles || res.tempFilePaths;
          if (!tempFiles || !tempFiles.length)
            return;
          uploadPhotos(tempFiles);
        }
      });
    }
    async function uploadPhotos(tempFiles) {
      common_vendor.index.showLoading({ title: "上传中...", mask: true });
      const token = common_vendor.index.getStorageSync("token");
      const baseUrl = api_request.BASE_URL;
      try {
        const uploadTasks = tempFiles.map((file) => {
          const filePath = typeof file === "string" ? file : file.path || file.tempFilePath;
          return new Promise((resolve, reject) => {
            common_vendor.index.uploadFile({
              url: `${baseUrl}/wx/social/albums/${albumId.value}/photos`,
              filePath,
              name: "files",
              header: {
                "Authorization": `Bearer ${token}`
              },
              success(res) {
                try {
                  const data = JSON.parse(res.data);
                  if (data.code === 200) {
                    resolve(data);
                  } else {
                    reject(new Error(data.msg || "上传失败"));
                  }
                } catch (e) {
                  reject(new Error("解析响应失败"));
                }
              },
              fail(err) {
                reject(err);
              }
            });
          });
        });
        await Promise.all(uploadTasks);
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "上传成功", icon: "success" });
        loadAlbumDetail();
      } catch (e) {
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "上传失败", icon: "none" });
        console.error("上传失败:", e);
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(album.value.albumName || "校友相册"),
        b: common_vendor.t(photos.value.length),
        c: photos.value.length
      }, photos.value.length ? {
        d: common_vendor.f(photos.value, (photo, idx, i0) => {
          return {
            a: getPhotoUrl(photo.photoUrl),
            b: common_vendor.o(($event) => previewImage(idx), idx),
            c: idx
          };
        }),
        e: currentIndex.value,
        f: common_vendor.o(onSwiperChange, "59"),
        g: common_vendor.t(currentIndex.value + 1),
        h: common_vendor.t(photos.value.length)
      } : {
        i: common_assets._imports_0$2
      }, {
        j: common_vendor.p({
          name: "arrow-left",
          size: "44",
          color: "#333"
        }),
        k: common_vendor.o(goPrev, "43"),
        l: common_vendor.p({
          name: "plus",
          size: "44",
          color: "#fff"
        }),
        m: common_vendor.o(chooseAndUpload, "05"),
        n: common_vendor.p({
          name: "arrow-right",
          size: "44",
          color: "#333"
        }),
        o: common_vendor.o(goNext, "a9"),
        p: currentPhoto.value
      }, currentPhoto.value ? {
        q: common_vendor.t(currentPhoto.value.description || "暂无描述")
      } : {}, {
        r: photos.value.length > 0
      }, photos.value.length > 0 ? {
        s: common_vendor.f(recentPhotos.value, (photo, idx, i0) => {
          return {
            a: getPhotoUrl(photo.photoUrl),
            b: idx,
            c: common_vendor.o(($event) => jumpToPhoto(idx), idx)
          };
        }),
        t: displayItems.value
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-0ba251af"]]);
wx.createPage(MiniProgramPage);
