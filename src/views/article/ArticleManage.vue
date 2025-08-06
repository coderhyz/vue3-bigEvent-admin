<script setup>
import { ref, onMounted } from 'vue'
import {
  Delete,
  Edit
} from '@element-plus/icons-vue'
import ChannelSelect from '@/components/ChannelSelect.vue'
// 获取文章列表
import { getArticleListService, artDelService } from '@/api/article'
// 事件格式化函数
import { formatTime } from '@/utils/format'
import DrawerPage from './components/DrawerPage.vue'
// 文章列表
const articleList = ref([])
// 加载效果
const loading = ref(false)
// 总条数
const total = ref(0)

//定义请求参数对象
const params = ref({
  pagenum: 1, //当前页
  pagesize: 5, //当前页生效的条数
  cate_id: '', //文章分类id
  state: '' //文章状态
})
// drawer子组件
const drawer = ref()
// 获取文章列表
async function getArticleList() {
  // 开始加载
  loading.value = true
  const res = await getArticleListService(params.value)
  // 文章列表赋值
  articleList.value = res.data.data
  // 总条数
  total.value = res.data.total
  // 结束加载
  loading.value = false
}
// 发布文章
function onPublishArticle() {
  // 打开抽屉层
  drawer.value.openDrawer({})
}
// 编辑文章
function onEditArticle(row) {
  drawer.value.openDrawer(row)
}
// 删除文章
async function onDeleteArticle(row) {
  await ElMessageBox.confirm('你确认删除该文章信息吗？', '温馨提示', {
    type: 'warning',
    confirmButtonText: '确认',
    cancelButtonText: '取消'
  })
  await artDelService(row.id)
  ElMessage({ type: 'success', message: '删除成功' })
  getArticleList()
}
// 处理分页逻辑
// 当前生效的条数改变
function onSizeChange(size) {
  // 重新从第一页渲染 基于最新的当前页和每页条数渲染
  params.value.pagenum = 1
  params.value.pagesize = size
  getArticleList()
}
// 页数改变
function onCurrentChange(num) {
  params.value.pagenum = num
  getArticleList()
}
// 搜索功能
function onSearch() {
  if (!params.value.state && !params.value.cate_id) {
    ElMessage.error('请选择筛选条件')
    return
  }
  params.value.pagenum = 1
  getArticleList()
}
// 重置功能 ->条件清空,重新从第一页渲染
function onReset() {
  if (!params.value.state && !params.value.cate_id) {
    ElMessage.error('无数据重置')
    return
  }
  // 将数据置为初始状态
  params.value.pagenum = 1
  params.value.cate_id = ''
  params.value.state = ''
  getArticleList()
}
// 接收success事件
function onSuccess(type) {
  //1. 如果类型为发布文章
  if (type === 'add') {
    // 2.计算要渲染的最后一页
    const lastpage = Math.ceil((total.value + 1) / params.value.pagesize
    )
    params.value.pagenum = lastpage
  }
  getArticleList()
}
onMounted(() => {
  getArticleList()
})
</script>

<template>
  <!-- 文章管理模块 -->
  <page-container title="文章管理">
    <template #extra>
      <el-button @click="onPublishArticle" type="primary">发布文章</el-button>
    </template>
    <!-- 表单区域 开始-->
    <el-form inline>
      <el-form-item label="文章分类：">
        <!-- vue3 =>v-model :modelValue 和@update:modelValue的简写 -->
        <!-- 文章分类选择组件 -->
        <ChannelSelect v-model:selectId="params.cate_id" width="100%"></ChannelSelect>
      </el-form-item>
      <el-form-item label="发布状态：">
        <el-select style="width: 200px;" v-model="params.state">
          <!--
          label:展示给前台看
          value:提交给后台
          -->
          <el-option label="已发布" value="已发布"></el-option>
          <el-option label="草稿" value="草稿"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="onSearch" type="primary">搜索</el-button>
        <el-button @click="onReset">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 表单区域结束 -->
    <!-- 表格区域 -->
    <el-table v-loading="loading" :data="articleList" style="width: 100%">
      <el-table-column prop="title" label="文章标题">
        <template #default="{ row }">
          <el-link type="primary" underline="never">{{ row.title }}</el-link>
        </template>
      </el-table-column>
      <el-table-column prop="cate_name" label="分类" />
      <!-- 时间格式化 -->
      <el-table-column prop="pub_date" label="发表时间">
        <!-- 使用作用域插槽实现时间格式化 -->
        <template #default="{ row }">
          {{ formatTime(row.pub_date) }}
        </template>
      </el-table-column>
      <el-table-column prop="state" label="状态" />
      <!-- 作用域插槽 -->
      <el-table-column label=" 操作" width="200">
        <!-- 默认作用域插槽 row就是每一行的数据 -->
        <template #default="{ row }">
          <el-button type="primary" plain :icon="Edit" circle @click="onEditArticle(row)">
          </el-button>
          <el-button type="danger" plain :icon="Delete" circle @click="onDeleteArticle(row)">
          </el-button>
        </template>
      </el-table-column>
      <!-- 无数据时候 -->
      <template #empty>
        <el-empty description="没有数据" />
      </template>

    </el-table>
    <!-- 分页器
        v-model:current-page：当前页数
        v-model:page-size：每页条数
        layout：工具栏布局
        total:总条数
        @size-change:每条页数改变事件
         @current-change:当前页数改变事件
       -->
    <el-pagination v-model:current-page="params.pagenum" v-model:page-size="params.pagesize" :page-sizes="[1, 2, 3, 5]"
      :background="true" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="onSizeChange"
      @current-change="onCurrentChange" style="margin-top: 20px;justify-content: flex-end;" />
    <!-- 抽屉组件 -->
    <DrawerPage ref="drawer" @success="onSuccess"></DrawerPage>
  </page-container>
</template>
<style lang="scss" scoped></style>
