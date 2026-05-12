<template>
  <el-container class="layout-container">
    <el-aside width="240px" class="aside">
      <div class="logo">
        <h2>智慧校友系统</h2>
      </div>
      <el-menu :default-active="activeMenu" :default-openeds="defaultOpeneds" router background-color="#001529" text-color="#ffffffb3" active-text-color="#fff">
        <el-menu-item index="/dashboard">
          <el-icon><Monitor /></el-icon>
          <span>数据大屏</span>
        </el-menu-item>
        <el-sub-menu index="/alumni">
          <template #title>
            <el-icon><User /></el-icon>
            <span>校友管理</span>
          </template>
          <el-menu-item index="/alumni/database">校友数据库</el-menu-item>
          <el-menu-item index="/alumni/student-archive">学生档案</el-menu-item>
          <el-menu-item index="/alumni/teacher-archive">教职工档案</el-menu-item>
          <el-menu-item index="/alumni/tags">标签管理</el-menu-item>
          <el-menu-item index="/alumni/famous">知名校友</el-menu-item>
          <el-menu-item index="/alumni/cards">校友卡管理</el-menu-item>
          <el-menu-item index="/alumni/history-dept">院系历史沿革</el-menu-item>
          <el-menu-item index="/alumni/registered-users">注册用户管理</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="/audit">
          <template #title>
            <el-icon><Select /></el-icon>
            <span>审批中心</span>
          </template>
          <el-menu-item index="/audit/index">审批中心</el-menu-item>
          <el-menu-item index="/audit/visit">返校预约</el-menu-item>
          <el-menu-item index="/audit/feedback">意见反馈</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/content">
          <el-icon><Document /></el-icon>
          <span>内容管理</span>
        </el-menu-item>
        <el-sub-menu index="/social">
          <template #title>
            <el-icon><ChatDotRound /></el-icon>
            <span>社交管理</span>
          </template>
          <el-menu-item index="/social/index">社交审核</el-menu-item>
          <el-menu-item index="/social/org-manage">组织管理</el-menu-item>
          <el-menu-item index="/social/class-manage">班级管理</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/activity">
          <el-icon><Calendar /></el-icon>
          <span>活动管理</span>
        </el-menu-item>
        <el-menu-item index="/donation">
          <el-icon><Wallet /></el-icon>
          <span>捐赠管理</span>
        </el-menu-item>
        <el-sub-menu index="/config">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统配置</span>
          </template>
          <el-menu-item index="/config/index">基础配置</el-menu-item>
          <el-menu-item index="/config/message">消息管理</el-menu-item>
          <el-menu-item index="/config/coupon">优惠券管理</el-menu-item>
          <el-menu-item index="/config/lottery">抽奖管理</el-menu-item>
          <el-menu-item index="/config/album">相册管理</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="item in breadcrumbItems" :key="item.path" :to="item.path ? { path: item.path } : undefined">{{ item.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown>
            <span class="user-name">{{ displayName }} <el-icon><ArrowDown /></el-icon></span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useUserStore } from '@/store/user';

const route = useRoute();
const userStore = useUserStore();
const activeMenu = computed(() => route.path);
const displayName = computed(() => userStore.nickname);

// 面包屑: 遍历 matched 路由，过滤掉无 title 的路由
const breadcrumbItems = computed(() =>
  route.matched
    .filter(r => r.meta?.title)
    .map(r => ({ title: r.meta.title, path: r.redirect ? '' : r.path }))
);

// 自动展开当前路径的父级子菜单
const defaultOpeneds = computed(() => {
  const parts = route.path.split('/').filter(Boolean);
  if (parts.length >= 2) return ['/' + parts[0]];
  return [];
});

function logout() {
  userStore.logout();
}
</script>

<style lang="scss" scoped>
.layout-container { height: 100vh; }
.aside { background: #001529; overflow-y: auto; }
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  h2 { color: #fff; font-size: 18px; white-space: nowrap; }
}
.header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}
.header-right { cursor: pointer; }
.user-name { display: flex; align-items: center; gap: 4px; }
.main { background: #f5f7fa; min-height: calc(100vh - 60px); padding: 24px; }
</style>
