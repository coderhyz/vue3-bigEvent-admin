<script setup>
import { ref, nextTick } from 'vue'
// 富文本编辑器
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { editArticleService, getArticleDetailService, publishArticleService } from '@/api/article'
import { baseURL } from '@/utils/request'
import axios from 'axios'
// 传递成功 的方法
const emits = defineEmits(['success'])
// 富文本编辑器模板
const editorRef = ref()
// 文章表单模板
const articleFormRef = ref()
// 控制抽屉组件的显示
const drawerVisible = ref(false)
// 默认数据
const defaultForm = {
  title: '', //文章标题
  cate_id: '', //分类id
  cover_img: '', //封面图片 file对象
  content: '', //文章内容
  state: '' //文章状态
}
// 准备文章表单数据
const articleForm = ref({
  ...defaultForm //对象展开
})
// 图片上传文件
const imageUrl = ref('')
// 表单校验
const rules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 3, max: 50, message: '标题长度在 3 到 50 个字符之间', trigger: 'blur' }
  ],
  cate_id: [
    { required: true, message: '请选择文章分类', trigger: 'change' }
  ],
  cover_img: [
    { required: true, message: '请上传文章封面', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
    { min: 10, message: '文章内容不能少于 10 个字符', trigger: 'blur' }
  ]
};
// 抽屉组件向外暴露方法，并进行回显数据
async function openDrawer(row) {

  if (row.id) { //如果id存在则为编辑文章
    // console.log('编辑回显')
    const res = await getArticleDetailService(row.id)
    articleForm.value = res.data.data
    // 图片需要单独处理回显->拼接基础地址
    imageUrl.value = baseURL + articleForm.value.cover_img
    // 提交给后台，需要的是 file 格式的，将网络图片，转成 file 格式
    // 网络图片转成 file 对象, 需要转换一下
    articleForm.value.cover_img = await imageUrlToFile(imageUrl.value, articleForm.value.cover_img)
  } else {
    // console.log('新增文章')
    articleForm.value = { ...defaultForm } //重置文章数据
    //重置文章表单并不能重置图片数据和文本编辑器数据 -> 需要手动重置
    // 图片地址的值
    imageUrl.value = ''
    // 富文本编辑器的值
    nextTick(() => {
      editorRef.value.setContents('')
    })
  }
  // 抽屉组件
  drawerVisible.value = true
}
// 将网络图片地址转换为File对象
// chatGPT prompt：封装一个函数，
// 基于 axios， 网络图片地址，转 file 对象， 请注意：写中文注释
async function imageUrlToFile(url, fileName) {
  try {
    // 第一步：使用axios获取网络图片数据
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const imageData = response.data;

    // 第二步：将图片数据转换为Blob对象
    const blob = new Blob([imageData], { type: response.headers['content-type'] });

    // 第三步：创建一个新的File对象
    const file = new File([blob], fileName, { type: blob.type });

    return file;
  } catch (error) {
    console.error('将图片转换为File对象时发生错误:', error);
    throw error;
  }
}
//图片上传组件
function onSelectFile(uploadFile) {
  console.log(uploadFile.raw)
  // 实现本地图片预览
  imageUrl.value = URL.createObjectURL(uploadFile.raw)
  // console.log(URL.createObjectURL(uploadFile.raw))  //blob:http://localhost:5173/60dbfc2b-c180-4f9e-848a-acc5473dd065
  // 图片上传提交
  articleForm.value.cover_img = uploadFile.raw
}

// 文件上传前的校验 返回一个布尔值
function beforeAvatarUpload(rawFile) {
  console.log(rawFile)
  if (rawFile.type !== 'image/jpeg') {
    ElMessage.error('上传图片必须是JPG格式!')
    return false
  } else if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error('上传图片大小不能超过2MB!')
    return false
  }
  return true
}
// 用户头像上传成功
function handleAvatarSuccess(response, uploadFile) {
  console.log(response, uploadFile)
}
//
// 发布|编辑文章业务
async function onPublishArticle(state) {
  // 1.将提交的文章表单状态设置为 '已发布' |'草稿'
  articleForm.value.state = state
  // 2.将articleForm表单转换为FormData表单提交
  const formdata = new FormData() //定义formdata表单
  // 3.遍历articleForm对象 添加到formdata中
  for (const key in articleForm.value) {
    formdata.append(key, articleForm.value[key])
  }
  // 4.校验是否存在id ,如果存在是编辑文章,不存在就是发布文章
  const isEdit = articleForm.value.id
  if (!isEdit) {
    // 发布文章接口
    await articleFormRef.value.validate()
    await publishArticleService(formdata)
    ElMessage.success('发布成功')
    // 抽屉组件隐藏
    drawerVisible.value = false
    // articleFormRef.value.clearValidate()
    // 传递添加成功的回调到父组件中
    emits('success', 'add') //传递发布文章参数
  } else {
    // 编辑文章接口
    // 注意一定是formdata对象
    await editArticleService(formdata)
    ElMessage.success('修改成功')
    // 抽屉组件隐藏
    drawerVisible.value = false
    emits('success', 'edit')

  }
}

defineExpose({
  openDrawer
})
</script>
<template>
  <!-- 抽屉组件 -->
  <el-drawer v-model="drawerVisible" :title="articleForm.id ? '新增文章' : '编辑文章'" size="40%">
    <!-- 表单区域
      -->
    <!-- 发表文章表单 -->
    <el-form :model="articleForm" :rules="rules" ref="articleFormRef" label-width="100px">
      <!-- 文章标题 -->
      <el-form-item label="文章标题" prop="title">
        <el-input v-model="articleForm.title" placeholder="请输入标题"></el-input>
      </el-form-item>
      <!-- 文章分类 -->
      <el-form-item label="文章分类" prop="cate_id">
        <channel-select v-model="articleForm.cate_id" width="100%"></channel-select>
      </el-form-item>
      <!-- 文章封面 -->
      <el-form-item label="文章封面" prop="cover_img">
        <!--此处需要关闭element-plus的自动上传，不需要配置action等参数
            只需要做前端的本地预览图片即可
            语法URL.createObjectURL(...)创建本地预览的地址，来预览
         -->
        <el-upload class="avatar-uploader" :on-success="handleAvatarSuccess" :on-change="onSelectFile"
          :show-file-list="false" :auto-upload="false" :before-upload="beforeAvatarUpload">
          <img v-if="imageUrl" :src="imageUrl" class="avatar" />
          <el-icon v-else class="avatar-uploader-icon">
            <Plus />
          </el-icon>
        </el-upload>
      </el-form-item>
      <!-- 富文本编辑器 -->
      <el-form-item label="文章内容" prop="content">
        <div class="editor">
          <!--
          v-model:content：绑定的对象内容
          content-type：内容格式
          -->
          <QuillEditor ref="editorRef" v-model:content="articleForm.content" content-type="html" theme="snow">
          </QuillEditor>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div style="flex: auto">
        <el-button @click="onPublishArticle('已发布')" type="primary">发布</el-button>
        <el-button @click="onPublishArticle('草稿')">草稿</el-button>
      </div>
    </template>
  </el-drawer>
</template>



<style lang="scss" scoped>
.avatar-uploader {
  .avatar {
    width: 178px;
    height: 178px;
    display: block;
  }


  .el-upload {
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);

    &:hover {
      border-color: pink;
    }
  }
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
}

.editor {
  width: 100%;

  :deep(.ql-editor) {
    min-height: 200px;
  }
}
</style>
