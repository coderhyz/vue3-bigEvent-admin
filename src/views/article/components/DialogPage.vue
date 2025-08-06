<script setup>
import { addArticleChannelService, editArticleChannelService } from '@/api/article'
import { ElMessage } from 'element-plus'
import { ref } from 'vue'
// 控制对话框的显示与隐藏
const dialogVisible = ref(false)
// 添加或者编辑的对象
const modelForm = ref({
  cate_name: '',
  cate_alias: ''
})
// 传递事件
const emit = defineEmits(['success'])
//获取表单元素
const dialogFormRef = ref()
// 将open方法暴露出
defineExpose({
  open
})
// 校验规则
const rules = ref({
  cate_name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    {
      pattern: /^\S{1,10}$/,
      message: '分类名必须是1-10位的非空字符',
      trigger: 'blur'
    }
  ],
  cate_alias: [
    { required: true, message: '请输入分类别名', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]{1,15}$/,
      message: '分类别名必须是1-15位的字母数字',
      trigger: 'blur'
    }
  ]
})
// 对外暴露一个open方法
function open(row) {
  dialogVisible.value = true
  // 将每一行分类的数据赋值给表单进行回显
  // 编辑分类时候会进行回显
  // console.log(row)
  modelForm.value = { ...row }
}

// 编辑或者更新分类提交方法
async function onSubmit() {
  // 进行表单预校验
  await dialogFormRef.value.validate()
  const isEdit = modelForm.value.id
  // 判断是新增还是编辑
  isEdit ? await editArticleChannelService(modelForm.value) : await addArticleChannelService(modelForm.value)
  ElMessage.success(isEdit ? '编辑成功' : '添加成功')
  // 清除表单校验信息
  dialogFormRef.value.clearValidate()
  dialogVisible.value = false
  // 传递成功信息
  emit('success')
}
function cancel() {
  dialogVisible.value = false;  // 清除表单校验信息
  dialogFormRef.value.clearValidate()
}


</script>
<template>
  <el-dialog @keyup.enter="onSubmit" v-model="dialogVisible" :title="modelForm.id ? '编辑分类' : '添加分类'" width="30%">
    <!-- 提交的表单 -->
    <el-form ref="dialogFormRef" :model="modelForm" :rules="rules" label-width="100px" size="large"
      style="padding: 10px;">
      <!-- 分类名称 -->
      <el-form-item label="分类名称" prop="cate_name">
        <el-input v-model="modelForm.cate_name" placeholder="请输入分类名称"></el-input>
      </el-form-item>
      <!-- 分类别名 -->
      <el-form-item label="分类别名" prop="cate_alias">
        <el-input v-model="modelForm.cate_alias" placeholder="请输入分类别名"></el-input>
      </el-form-item>
    </el-form>
    <!-- 底部自定义插槽 -->
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="onSubmit"> 确认 </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped></style>
