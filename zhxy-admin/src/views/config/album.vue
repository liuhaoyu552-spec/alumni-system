<template>
  <div class="page-container">
    <h2 class="page-title">相册管理</h2>
    <el-card>
      <template #header>
        <div class="card-header">
          <span>相册列表</span>
          <div>
            <el-button type="primary" size="small" @click="showAlbumDialog(null)">+ 新建相册</el-button>
            <el-button size="small" @click="fetchData">刷新</el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm">
        <el-form-item label="相册名称"><el-input v-model="searchForm.keyword" placeholder="搜索名称" clearable @clear="fetchData" @keyup.enter="fetchData" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.albumType" placeholder="全部" clearable @change="fetchData">
            <el-option label="组织相册" value="org" />
            <el-option label="班级相册" value="class" />
            <el-option label="活动相册" value="activity" />
            <el-option label="个人相册" value="personal" />
          </el-select>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="albumName" label="相册名称" min-width="160" />
        <el-table-column prop="albumType" label="类型" width="100" />
        <el-table-column prop="relationId" label="关联ID" width="80" />
        <el-table-column prop="photoCount" label="照片数" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '公开' : '私密' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewPhotos(row)">查看照片</el-button>
            <el-button type="primary" link size="small" @click="showAlbumDialog(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDeleteAlbum(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 相册弹窗 -->
    <el-dialog v-model="albumDialogVisible" :title="editingAlbum ? '编辑相册' : '新建相册'" width="450px">
      <el-form :model="albumForm" label-width="100px">
        <el-form-item label="相册名称"><el-input v-model="albumForm.albumName" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="albumForm.coverImg" placeholder="图片URL" /></el-form-item>
        <el-form-item label="类型">
          <el-select v-model="albumForm.albumType" style="width:100%">
            <el-option label="组织相册" value="org" />
            <el-option label="班级相册" value="class" />
            <el-option label="活动相册" value="activity" />
            <el-option label="个人相册" value="personal" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联ID"><el-input-number v-model="albumForm.relationId" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="albumForm.status">
            <el-radio :value="1">公开</el-radio>
            <el-radio :value="0">私密</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="albumDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveAlbum">保存</el-button>
      </template>
    </el-dialog>

    <!-- 照片查看弹窗 -->
    <el-dialog v-model="photosVisible" width="800px">
      <template #header>
        <div class="card-header">
          <span>照片列表</span>
          <el-button type="primary" size="small" @click="triggerUpload" :loading="uploading">+ 上传照片</el-button>
        </div>
      </template>
      <div v-if="photos.length" style="display:flex;flex-wrap:wrap;gap:12px">
        <div v-for="p in photos" :key="p.id" style="position:relative;width:160px">
          <img :src="getPhotoUrl(p.photoUrl)" style="width:160px;height:120px;object-fit:cover;border-radius:8px" @error="e => e.target.style.display='none'" />
          <el-button type="danger" size="small" circle style="position:absolute;top:4px;right:4px" @click="handleDeletePhoto(p.id)">×</el-button>
        </div>
      </div>
      <el-empty v-else description="暂无照片" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '@/api/request';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const tableData = ref([]);
const searchForm = reactive({ keyword: '', albumType: null });

const albumDialogVisible = ref(false);
const editingAlbum = ref(null);
const defaultAlbum = () => ({ albumName: '', coverImg: '', albumType: 'org', relationId: null, status: 1 });
const albumForm = reactive(defaultAlbum());

const photosVisible = ref(false);
const currentAlbumId = ref(null);
const photos = ref([]);
const uploading = ref(false);

onMounted(() => fetchData());

function getPhotoUrl(url) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return url;
}

async function fetchData() {
  loading.value = true;
  try {
    const params = {};
    if (searchForm.keyword) params.keyword = searchForm.keyword;
    if (searchForm.albumType) params.albumType = searchForm.albumType;
    tableData.value = await get('/admin/album/list', params) || [];
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function showAlbumDialog(row) {
  if (row) { editingAlbum.value = row; Object.assign(albumForm, row); }
  else { editingAlbum.value = null; Object.assign(albumForm, defaultAlbum()); }
  albumDialogVisible.value = true;
}

async function saveAlbum() {
  try {
    if (editingAlbum.value) await put(`/admin/album/${editingAlbum.value.id}`, { ...albumForm });
    else await post('/admin/album', { ...albumForm });
    ElMessage.success('保存成功');
    albumDialogVisible.value = false;
    fetchData();
  } catch (e) { /* ignore */ }
}

async function handleDeleteAlbum(id) {
  try {
    await ElMessageBox.confirm('删除相册将同时删除所有照片，确定？', '提示', { type: 'warning' });
    await del(`/admin/album/${id}`);
    ElMessage.success('删除成功');
    fetchData();
  } catch (e) { /* ignore */ }
}

async function viewPhotos(row) {
  currentAlbumId.value = row.id;
  try { photos.value = await get('/admin/album/photos', { albumId: row.id }) || []; } catch (e) { /* ignore */ }
  photosVisible.value = true;
}

async function handleDeletePhoto(id) {
  try { await del(`/admin/album/photos/${id}`); ElMessage.success('已删除'); photos.value = photos.value.filter(p => p.id !== id); } catch (e) { /* ignore */ }
}

function triggerUpload() {
  const input = document.createElement('input');
  input.type = 'file';
  input.multiple = true;
  input.accept = 'image/*';
  input.onchange = onFilesSelected;
  input.click();
}

async function onFilesSelected(e) {
  const files = e.target.files;
  if (!files || !files.length) return;
  uploading.value = true;
  try {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
    const token = localStorage.getItem('token');
    await axios.post('/api/admin/album/' + currentAlbumId.value + '/upload', formData, {
      headers: {
        'Authorization': token ? 'Bearer ' + token : '',
      },
    });
    ElMessage.success('上传成功');
    await viewPhotos({ id: currentAlbumId.value });
    await fetchData();
  } catch (e) {
    ElMessage.error('上传失败');
  } finally {
    uploading.value = false;
    e.target.value = '';
  }
}
</script>

<style lang="scss" scoped>
.page-title { font-size: 22px; font-weight: 600; margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>
