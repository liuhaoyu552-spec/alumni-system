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
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const activeCategory = common_vendor.ref(0);
    const categories = [
      { label: "全部", value: "" },
      { label: "最新", value: "" },
      { label: "校友动态", value: "校友动态" },
      { label: "母校新闻", value: "母校新闻" },
      { label: "行业交流", value: "行业交流" },
      { label: "求职招聘", value: "求职招聘" }
    ];
    const posts = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const showPublish = common_vendor.ref(false);
    const publishContent = common_vendor.ref("");
    const publishing = common_vendor.ref(false);
    const commentPost = common_vendor.ref(null);
    const commentContent = common_vendor.ref("");
    const comments = common_vendor.ref([]);
    const showComment = common_vendor.ref(false);
    common_vendor.onMounted(() => fetchPosts());
    async function fetchPosts() {
      loading.value = true;
      try {
        const cat = categories[activeCategory.value];
        const params = { page: page.value, size: 20 };
        if (cat.value)
          params.category = cat.value;
        const res = await api_request.get("/wx/social/posts", params);
        if (res) {
          const records = res.records || [];
          posts.value = page.value === 1 ? records : [...posts.value, ...records];
          noMore.value = records.length < 20;
          if (userStore.token && records.length) {
            const likedChecks = records.map(async (item) => {
              try {
                const r = await api_request.get(`/wx/social/posts/${item.id}/liked`);
                item.liked = r.liked || false;
              } catch (e) {
                item.liked = false;
              }
            });
            await Promise.all(likedChecks);
          }
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function switchCategory(idx) {
      activeCategory.value = idx;
      page.value = 1;
      noMore.value = false;
      fetchPosts();
    }
    function loadMore() {
      if (loading.value || noMore.value)
        return;
      page.value++;
      fetchPosts();
    }
    function parseImages(images) {
      if (!images)
        return [];
      if (Array.isArray(images))
        return images;
      try {
        return JSON.parse(images);
      } catch (e) {
        return [];
      }
    }
    async function doPublish() {
      if (!publishContent.value.trim())
        return common_vendor.index.showToast({ title: "请输入内容", icon: "none" });
      publishing.value = true;
      try {
        await api_request.post("/wx/social/posts", {
          content: publishContent.value,
          postCategory: categories[activeCategory.value].value || "校友动态"
        });
        common_vendor.index.showToast({ title: "发布成功", icon: "success" });
        showPublish.value = false;
        publishContent.value = "";
        fetchPosts();
      } catch (e) {
      }
      publishing.value = false;
    }
    async function handleLike(item) {
      if (!userStore.token)
        return common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      try {
        if (item.liked) {
          await api_request.del(`/wx/social/posts/${item.id}/like`);
          item.liked = false;
          item.likeCount = Math.max(0, (item.likeCount || 1) - 1);
        } else {
          await api_request.post(`/wx/social/posts/${item.id}/like`);
          item.liked = true;
          item.likeCount = (item.likeCount || 0) + 1;
        }
      } catch (e) {
      }
    }
    async function handleComment(item) {
      if (!userStore.token)
        return common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      commentPost.value = item;
      showComment.value = true;
      try {
        comments.value = await api_request.get(`/wx/social/posts/${item.id}/comments`) || [];
      } catch (e) {
        comments.value = [];
      }
    }
    async function submitComment() {
      var _a, _b;
      if (!commentContent.value.trim())
        return;
      try {
        await api_request.post(`/wx/social/posts/${commentPost.value.id}/comments`, {
          content: commentContent.value
        });
        common_vendor.index.showToast({ title: "评论成功", icon: "success" });
        const newComment = {
          id: Date.now(),
          content: commentContent.value,
          userId: (_a = userStore.userInfo) == null ? void 0 : _a.id,
          userName: ((_b = userStore.userInfo) == null ? void 0 : _b.nickName) || "我",
          createTime: (/* @__PURE__ */ new Date()).toISOString()
        };
        comments.value.push(newComment);
        commentContent.value = "";
        commentPost.value.commentCount = (commentPost.value.commentCount || 0) + 1;
      } catch (e) {
      }
    }
    function handleShare(item) {
      common_vendor.index.showActionSheet({
        itemList: ["分享给朋友", "生成海报"],
        success(res) {
          if (res.tapIndex === 0) {
            common_vendor.index.setClipboardData({ data: item.content || "分享校友广场动态" });
            common_vendor.index.showToast({ title: "已复制内容，请分享给好友", icon: "none" });
          }
        }
      });
    }
    function closeComment() {
      showComment.value = false;
      commentContent.value = "";
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(categories, (cat, idx, i0) => {
          return {
            a: common_vendor.t(cat.label),
            b: idx,
            c: activeCategory.value === idx ? 1 : "",
            d: common_vendor.o(($event) => switchCategory(idx), idx)
          };
        }),
        b: common_vendor.o(($event) => showPublish.value = true, "d6"),
        c: common_vendor.f(posts.value, (item, idx, i0) => {
          return common_vendor.e({
            a: item.avatar || "/static/images/default-avatar.png",
            b: common_vendor.t(item.userName || "校友"),
            c: common_vendor.t(item.createTime),
            d: common_vendor.t(item.content),
            e: item.images
          }, item.images ? {
            f: common_vendor.f(parseImages(item.images), (img, i, i1) => {
              return {
                a: i,
                b: img
              };
            })
          } : {}, {
            g: item.location
          }, item.location ? {
            h: "c2e1b938-0-" + i0,
            i: common_vendor.p({
              name: "map",
              size: "24",
              color: "#999"
            }),
            j: common_vendor.t(item.location)
          } : {}, {
            k: "c2e1b938-1-" + i0,
            l: common_vendor.p({
              name: "heart",
              size: "32",
              color: item.liked ? "#FF4D4F" : "#999"
            }),
            m: common_vendor.t(item.likeCount || 0),
            n: common_vendor.o(($event) => handleLike(item), idx),
            o: "c2e1b938-2-" + i0,
            p: common_vendor.t(item.commentCount || 0),
            q: common_vendor.o(($event) => handleComment(item), idx),
            r: "c2e1b938-3-" + i0,
            s: common_vendor.o(($event) => handleShare(item), idx),
            t: idx
          });
        }),
        d: common_vendor.p({
          name: "chat",
          size: "32",
          color: "#999"
        }),
        e: common_vendor.p({
          name: "share",
          size: "32",
          color: "#999"
        }),
        f: !loading.value && !posts.value.length
      }, !loading.value && !posts.value.length ? {} : {}, {
        g: common_vendor.o(loadMore, "de"),
        h: showPublish.value
      }, showPublish.value ? {
        i: publishContent.value,
        j: common_vendor.o(($event) => publishContent.value = $event.detail.value, "7e"),
        k: common_vendor.o(doPublish, "25"),
        l: publishing.value,
        m: common_vendor.o(() => {
        }, "f3"),
        n: common_vendor.o(($event) => showPublish.value = false, "41")
      } : {}, {
        o: showComment.value
      }, showComment.value ? common_vendor.e({
        p: common_vendor.f(comments.value, (c, k0, i0) => {
          return {
            a: common_vendor.t(c.userName || "校友"),
            b: common_vendor.t(c.content),
            c: common_vendor.t(c.createTime),
            d: c.id
          };
        }),
        q: !comments.value.length
      }, !comments.value.length ? {} : {}, {
        r: common_vendor.o(submitComment, "36"),
        s: commentContent.value,
        t: common_vendor.o(($event) => commentContent.value = $event.detail.value, "ad"),
        v: common_vendor.o(submitComment, "ec"),
        w: common_vendor.o(() => {
        }, "9b"),
        x: common_vendor.o(closeComment, "4d")
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-c2e1b938"]]);
wx.createPage(MiniProgramPage);
