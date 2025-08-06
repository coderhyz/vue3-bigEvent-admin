<script setup>
import { ref, onMounted } from 'vue'
import {
  Delete,
  Edit
} from '@element-plus/icons-vue'
import PageContainer from '@/components/PageContainer.vue'
import DialogPage from './components/DialogPage.vue'
import { deleteArticleChannelService, getArticleChannelService } from '@/api/article'
import { ElMessageBox, ElMessage } from 'element-plus'
//定义文章列表
const articleChannelList = ref([])
// 加载效果
const loading = ref(false)
// 弹窗实例对象
const dialog = ref()
// 获取文章分类列表
async function getArticleList() {
  loading.value = true
  const res = await getArticleChannelService()
  articleChannelList.value = res.data.data
  // console.log(articleChannelList.value)
  loading.value = false
}
// 编辑操作
function handleEdit(row) {
  // 调用子组件的方法,并传递每一列分类信息对象
  dialog.value.open(row)

}

// 新增操作
function handleAdd() {
  // 调用子组件的方法,传递空对象
  dialog.value.open({})
}
// 删除操作
async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      '此分类会被删除，要继续吗？',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    await deleteArticleChannelService(row.id)
    ElMessage.success('删除成功')
    getArticleList()
  } catch (error) {

  }
}
// 监听dialog组件传来的成功事件,并渲染函数
function onSubmitSuccess() {
  getArticleList()
}
onMounted(() => {
  getArticleList()
})
</script>
<template>
  <PageContainer title="文章分类">
    <!-- 具名插槽定义按钮 -->
    <template #extra>
      <el-button @click="handleAdd" type="primary"> 添加分类</el-button>
    </template>
    <!-- v-loading实现表格加载效果 -->
    <!--
      data:为表格绑定的值
      label为每列描述
      prop为每列参数-->
    <el-table v-loading="loading" :data="articleChannelList" style="width: 100%">
      <el-table-column type="index" width="100" label="序号" />
      <el-table-column prop="cate_name" label="分类" />
      <el-table-column prop="cate_alias" label="别名" />
      <el-table-column label=" 操作" width="200">
        <!-- 默认作用域插槽 row就是articleChannelList的一项 -->
        <template #default="{ row, $index }">
          <el-button type="primary" plain :icon="Edit" circle @click="handleEdit(row, $index)">
          </el-button>
          <el-button type="danger" plain :icon="Delete" circle @click="handleDelete(row, $index)">
          </el-button>
        </template>
      </el-table-column>

      <!-- 空数据插槽 -->
      <template #empty>
        <el-empty description="没有数据" />
      </template>
    </el-table>
    <!-- dialog组件 -->
    <DialogPage ref="dialog" @success="onSubmitSuccess"></DialogPage>
  </PageContainer>
</template>


<style lang="scss" scoped></style>
